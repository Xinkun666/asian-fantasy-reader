-- Phase 4: Credits, cost control, token usage logging, provider fallback, and translation cache.

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS credit_balance INTEGER NOT NULL DEFAULT 0 CHECK (credit_balance >= 0),
  ADD COLUMN IF NOT EXISTS initial_credits_granted BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS daily_token_limit INTEGER NOT NULL DEFAULT 1000000 CHECK (daily_token_limit >= 0),
  ADD COLUMN IF NOT EXISTS cache_sharing_enabled BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE public.reader_projects
  ADD COLUMN IF NOT EXISTS glossary_version INTEGER NOT NULL DEFAULT 1 CHECK (glossary_version > 0),
  ADD COLUMN IF NOT EXISTS file_hash TEXT;

ALTER TABLE public.reader_chapters
  ADD COLUMN IF NOT EXISTS chapter_hash TEXT,
  ADD COLUMN IF NOT EXISTS source_text_hash TEXT;

ALTER TABLE public.ai_jobs
  ADD COLUMN IF NOT EXISTS reserved_credit_cost INTEGER NOT NULL DEFAULT 0 CHECK (reserved_credit_cost >= 0),
  ADD COLUMN IF NOT EXISTS credit_cost INTEGER NOT NULL DEFAULT 0 CHECK (credit_cost >= 0),
  ADD COLUMN IF NOT EXISTS refunded_credit_cost INTEGER NOT NULL DEFAULT 0 CHECK (refunded_credit_cost >= 0),
  ADD COLUMN IF NOT EXISTS cost_usd NUMERIC(12, 6) NOT NULL DEFAULT 0 CHECK (cost_usd >= 0),
  ADD COLUMN IF NOT EXISTS cache_status TEXT NOT NULL DEFAULT 'miss',
  ADD COLUMN IF NOT EXISTS fallback_used BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE public.ai_jobs
  DROP CONSTRAINT IF EXISTS ai_jobs_cache_status_check;

ALTER TABLE public.ai_jobs
  ADD CONSTRAINT ai_jobs_cache_status_check CHECK (cache_status IN ('hit', 'miss', 'bypass'));

CREATE TABLE IF NOT EXISTS public.credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  admin_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  ai_job_id UUID REFERENCES public.ai_jobs(id) ON DELETE SET NULL,
  project_id UUID REFERENCES public.reader_projects(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('grant', 'admin_adjust', 'debit', 'refund')),
  amount INTEGER NOT NULL CHECK (amount <> 0),
  balance_after INTEGER NOT NULL CHECK (balance_after >= 0),
  description TEXT NOT NULL DEFAULT '',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.token_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID REFERENCES public.ai_jobs(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.reader_projects(id) ON DELETE SET NULL,
  chapter_id UUID REFERENCES public.reader_chapters(id) ON DELETE SET NULL,
  job_type TEXT NOT NULL,
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  prompt_tokens INTEGER NOT NULL DEFAULT 0 CHECK (prompt_tokens >= 0),
  completion_tokens INTEGER NOT NULL DEFAULT 0 CHECK (completion_tokens >= 0),
  total_tokens INTEGER GENERATED ALWAYS AS (prompt_tokens + completion_tokens) STORED,
  cost_usd NUMERIC(12, 6) NOT NULL DEFAULT 0 CHECK (cost_usd >= 0),
  credit_cost INTEGER NOT NULL DEFAULT 0 CHECK (credit_cost >= 0),
  retry_count INTEGER NOT NULL DEFAULT 0 CHECK (retry_count >= 0),
  fallback_used BOOLEAN NOT NULL DEFAULT false,
  is_retry BOOLEAN NOT NULL DEFAULT false,
  cache_status TEXT NOT NULL DEFAULT 'miss' CHECK (cache_status IN ('hit', 'miss', 'bypass')),
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.translation_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.reader_projects(id) ON DELETE CASCADE,
  chapter_id UUID REFERENCES public.reader_chapters(id) ON DELETE SET NULL,
  scope TEXT NOT NULL DEFAULT 'private' CHECK (scope IN ('private', 'shared')),
  file_hash TEXT NOT NULL,
  chapter_hash TEXT NOT NULL,
  source_text_hash TEXT NOT NULL,
  glossary_version INTEGER NOT NULL CHECK (glossary_version > 0),
  model TEXT NOT NULL,
  provider TEXT NOT NULL,
  translated_text TEXT NOT NULL,
  hit_count INTEGER NOT NULL DEFAULT 0 CHECK (hit_count >= 0),
  last_hit_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, file_hash, chapter_hash, source_text_hash, glossary_version, model)
);

CREATE TABLE IF NOT EXISTS public.ai_credit_pricing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_type TEXT NOT NULL UNIQUE,
  credit_multiplier NUMERIC(8, 4) NOT NULL DEFAULT 1 CHECK (credit_multiplier > 0),
  min_credit_cost INTEGER NOT NULL DEFAULT 1 CHECK (min_credit_cost >= 0),
  max_tokens INTEGER NOT NULL DEFAULT 8000 CHECK (max_tokens > 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS credit_transactions_user_created_idx ON public.credit_transactions (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS credit_transactions_type_idx ON public.credit_transactions (type, created_at DESC);
CREATE INDEX IF NOT EXISTS credit_transactions_job_idx ON public.credit_transactions (ai_job_id);
CREATE INDEX IF NOT EXISTS token_usage_logs_user_created_idx ON public.token_usage_logs (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS token_usage_logs_project_created_idx ON public.token_usage_logs (project_id, created_at DESC);
CREATE INDEX IF NOT EXISTS token_usage_logs_job_idx ON public.token_usage_logs (job_id);
CREATE INDEX IF NOT EXISTS token_usage_logs_created_idx ON public.token_usage_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS token_usage_logs_provider_idx ON public.token_usage_logs (provider, model);
CREATE INDEX IF NOT EXISTS token_usage_logs_job_type_idx ON public.token_usage_logs (job_type);
CREATE INDEX IF NOT EXISTS translation_cache_lookup_idx ON public.translation_cache (user_id, source_text_hash, glossary_version, model);
CREATE INDEX IF NOT EXISTS translation_cache_project_idx ON public.translation_cache (project_id, created_at DESC);
CREATE INDEX IF NOT EXISTS reader_projects_file_hash_idx ON public.reader_projects (file_hash);
CREATE INDEX IF NOT EXISTS reader_chapters_source_hash_idx ON public.reader_chapters (source_text_hash);

ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.token_usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.translation_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_credit_pricing ENABLE ROW LEVEL SECURITY;

-- AI job writes are server-owned from Phase 4 onward so users cannot forge
-- active jobs or cost records through direct client-side PostgREST calls.
DROP POLICY IF EXISTS "Users can insert own ai jobs" ON public.ai_jobs;
DROP POLICY IF EXISTS "Users can update own ai jobs" ON public.ai_jobs;
DROP POLICY IF EXISTS "Users can delete own ai jobs" ON public.ai_jobs;

DROP POLICY IF EXISTS "Users can read own credit transactions" ON public.credit_transactions;
CREATE POLICY "Users can read own credit transactions" ON public.credit_transactions
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can read all credit transactions" ON public.credit_transactions;
CREATE POLICY "Admins can read all credit transactions" ON public.credit_transactions
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  );

DROP POLICY IF EXISTS "Users can read own token usage" ON public.token_usage_logs;
CREATE POLICY "Users can read own token usage" ON public.token_usage_logs
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own token usage" ON public.token_usage_logs;

DROP POLICY IF EXISTS "Admins can read all token usage" ON public.token_usage_logs;
CREATE POLICY "Admins can read all token usage" ON public.token_usage_logs
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  );

DROP POLICY IF EXISTS "Users can read own translation cache" ON public.translation_cache;
CREATE POLICY "Users can read own translation cache" ON public.translation_cache
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own translation cache" ON public.translation_cache;
CREATE POLICY "Users can insert own translation cache" ON public.translation_cache
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own translation cache" ON public.translation_cache;
CREATE POLICY "Users can update own translation cache" ON public.translation_cache
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own translation cache" ON public.translation_cache;
CREATE POLICY "Users can delete own translation cache" ON public.translation_cache
  FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can read cache stats" ON public.translation_cache;
CREATE POLICY "Admins can read cache stats" ON public.translation_cache
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  );

DROP POLICY IF EXISTS "Admins can read pricing" ON public.ai_credit_pricing;
CREATE POLICY "Admins can read pricing" ON public.ai_credit_pricing
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  );

DROP POLICY IF EXISTS "Users can read pricing" ON public.ai_credit_pricing;
CREATE POLICY "Users can read pricing" ON public.ai_credit_pricing
  FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admins can update pricing" ON public.ai_credit_pricing;
CREATE POLICY "Admins can update pricing" ON public.ai_credit_pricing
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  );

CREATE OR REPLACE FUNCTION public.adjust_user_credits(
  p_user_id UUID,
  p_amount INTEGER,
  p_type TEXT,
  p_description TEXT DEFAULT '',
  p_ai_job_id UUID DEFAULT NULL,
  p_project_id UUID DEFAULT NULL,
  p_admin_user_id UUID DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS public.credit_transactions AS $$
DECLARE
  v_is_service_role BOOLEAN := auth.role() = 'service_role';
  v_actor UUID := CASE
    WHEN auth.role() = 'service_role' THEN COALESCE(p_admin_user_id, p_user_id)
    ELSE auth.uid()
  END;
  v_actor_role TEXT;
  v_balance INTEGER;
  v_new_balance INTEGER;
  v_transaction public.credit_transactions;
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED';
  END IF;

  IF p_amount = 0 THEN
    RAISE EXCEPTION 'CREDIT_AMOUNT_MUST_NOT_BE_ZERO';
  END IF;

  IF p_type NOT IN ('grant', 'admin_adjust', 'debit', 'refund') THEN
    RAISE EXCEPTION 'INVALID_CREDIT_TRANSACTION_TYPE';
  END IF;

  SELECT role INTO v_actor_role FROM public.users WHERE id = v_actor;

  IF NOT v_is_service_role AND COALESCE(v_actor_role, '') <> 'admin' THEN
    RAISE EXCEPTION 'CREDIT_ADJUSTMENT_FORBIDDEN';
  END IF;

  IF NOT v_is_service_role AND p_user_id <> v_actor THEN
    RAISE EXCEPTION 'CREDIT_ADJUSTMENT_FORBIDDEN';
  END IF;

  IF p_type = 'admin_adjust' AND COALESCE(v_actor_role, '') <> 'admin' THEN
    RAISE EXCEPTION 'ADMIN_ROLE_REQUIRED';
  END IF;

  IF p_type = 'debit' AND p_amount > 0 THEN
    RAISE EXCEPTION 'DEBIT_AMOUNT_MUST_BE_NEGATIVE';
  END IF;

  IF p_type IN ('grant', 'refund') AND p_amount < 0 THEN
    RAISE EXCEPTION 'CREDIT_AMOUNT_MUST_BE_POSITIVE';
  END IF;

  SELECT credit_balance INTO v_balance
  FROM public.users
  WHERE id = p_user_id
  FOR UPDATE;

  IF v_balance IS NULL THEN
    RAISE EXCEPTION 'USER_NOT_FOUND';
  END IF;

  v_new_balance := v_balance + p_amount;

  IF v_new_balance < 0 THEN
    RAISE EXCEPTION 'INSUFFICIENT_CREDITS';
  END IF;

  PERFORM set_config('app.credit_adjustment', 'on', true);

  UPDATE public.users
  SET credit_balance = v_new_balance
  WHERE id = p_user_id;

  INSERT INTO public.credit_transactions (
    user_id,
    admin_user_id,
    ai_job_id,
    project_id,
    type,
    amount,
    balance_after,
    description,
    metadata
  ) VALUES (
    p_user_id,
    p_admin_user_id,
    p_ai_job_id,
    p_project_id,
    p_type,
    p_amount,
    v_new_balance,
    COALESCE(p_description, ''),
    COALESCE(p_metadata, '{}'::jsonb)
  )
  RETURNING * INTO v_transaction;

  RETURN v_transaction;
END;
$$ LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public;

CREATE OR REPLACE FUNCTION public.protect_user_credit_fields()
RETURNS TRIGGER AS $$
DECLARE
  v_actor_role TEXT;
  v_credit_context TEXT := current_setting('app.credit_adjustment', true);
BEGIN
  IF v_credit_context = 'on' THEN
    RETURN NEW;
  END IF;

  SELECT role INTO v_actor_role FROM public.users WHERE id = auth.uid();

  IF COALESCE(v_actor_role, '') = 'admin' THEN
    RETURN NEW;
  END IF;

  IF NEW.credit_balance IS DISTINCT FROM OLD.credit_balance
    OR NEW.initial_credits_granted IS DISTINCT FROM OLD.initial_credits_granted
    OR NEW.daily_token_limit IS DISTINCT FROM OLD.daily_token_limit
  THEN
    RAISE EXCEPTION 'CREDIT_FIELDS_ARE_LEDGER_CONTROLLED';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public;

DROP TRIGGER IF EXISTS protect_user_credit_fields ON public.users;
CREATE TRIGGER protect_user_credit_fields
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.protect_user_credit_fields();

CREATE OR REPLACE FUNCTION public.grant_initial_credits(
  p_user_id UUID,
  p_amount INTEGER
)
RETURNS public.credit_transactions AS $$
DECLARE
  v_is_service_role BOOLEAN := auth.role() = 'service_role';
  v_actor UUID := CASE
    WHEN auth.role() = 'service_role' THEN p_user_id
    ELSE auth.uid()
  END;
  v_actor_role TEXT;
  v_already_granted BOOLEAN;
  v_transaction public.credit_transactions;
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED';
  END IF;

  SELECT role INTO v_actor_role FROM public.users WHERE id = v_actor;

  IF NOT v_is_service_role AND COALESCE(v_actor_role, '') <> 'admin' THEN
    RAISE EXCEPTION 'INITIAL_CREDIT_GRANT_FORBIDDEN';
  END IF;

  IF NOT v_is_service_role AND p_user_id <> v_actor THEN
    RAISE EXCEPTION 'INITIAL_CREDIT_GRANT_FORBIDDEN';
  END IF;

  SELECT initial_credits_granted INTO v_already_granted
  FROM public.users
  WHERE id = p_user_id
  FOR UPDATE;

  IF v_already_granted IS NULL THEN
    RAISE EXCEPTION 'USER_NOT_FOUND';
  END IF;

  IF v_already_granted OR p_amount <= 0 THEN
    SELECT * INTO v_transaction
    FROM public.credit_transactions
    WHERE user_id = p_user_id AND type = 'grant'
    ORDER BY created_at ASC
    LIMIT 1;
    RETURN v_transaction;
  END IF;

  PERFORM set_config('app.credit_adjustment', 'on', true);

  UPDATE public.users
  SET initial_credits_granted = true
  WHERE id = p_user_id;

  SELECT * INTO v_transaction FROM public.adjust_user_credits(
    p_user_id,
    p_amount,
    'grant',
    'Initial Reader credit grant',
    NULL,
    NULL,
    NULL,
    jsonb_build_object('source', 'initial_grant')
  );

  RETURN v_transaction;
END;
$$ LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public;

CREATE OR REPLACE FUNCTION public.increment_project_glossary_version(p_project_id UUID)
RETURNS INTEGER AS $$
DECLARE
  v_actor UUID := auth.uid();
  v_actor_role TEXT;
  v_user_id UUID;
  v_version INTEGER;
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED';
  END IF;

  SELECT user_id INTO v_user_id FROM public.reader_projects WHERE id = p_project_id;
  SELECT role INTO v_actor_role FROM public.users WHERE id = v_actor;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'PROJECT_NOT_FOUND';
  END IF;

  IF v_user_id <> v_actor AND COALESCE(v_actor_role, '') <> 'admin' THEN
    RAISE EXCEPTION 'GLOSSARY_VERSION_UPDATE_FORBIDDEN';
  END IF;

  UPDATE public.reader_projects
  SET glossary_version = glossary_version + 1
  WHERE id = p_project_id
  RETURNING glossary_version INTO v_version;

  RETURN v_version;
END;
$$ LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public;

DROP TRIGGER IF EXISTS ai_credit_pricing_updated_at ON public.ai_credit_pricing;
CREATE TRIGGER ai_credit_pricing_updated_at
  BEFORE UPDATE ON public.ai_credit_pricing
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.ai_credit_pricing (task_type, credit_multiplier, min_credit_cost, max_tokens) VALUES
  ('translate_chapter', 1.00, 1, 8000),
  ('extract_glossary', 0.60, 1, 2400),
  ('chapter_recap', 0.35, 1, 240),
  ('extract_characters', 0.50, 1, 1600)
ON CONFLICT (task_type) DO UPDATE SET
  credit_multiplier = EXCLUDED.credit_multiplier,
  min_credit_cost = EXCLUDED.min_credit_cost,
  max_tokens = EXCLUDED.max_tokens,
  updated_at = now();
