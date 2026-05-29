-- Phase 5: Mock checkout sessions and purchase credit transactions.

ALTER TABLE public.credit_transactions
  DROP CONSTRAINT IF EXISTS credit_transactions_type_check;

ALTER TABLE public.credit_transactions
  ADD CONSTRAINT credit_transactions_type_check
  CHECK (type IN ('grant', 'admin_adjust', 'debit', 'refund', 'purchase'));

CREATE TABLE IF NOT EXISTS public.mock_checkout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  package_id TEXT NOT NULL,
  amount_usd NUMERIC(10, 2) NOT NULL CHECK (amount_usd > 0),
  credits INTEGER NOT NULL CHECK (credits > 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'canceled', 'expired')),
  credit_transaction_id UUID REFERENCES public.credit_transactions(id) ON DELETE SET NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS mock_checkout_sessions_user_created_idx ON public.mock_checkout_sessions (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS mock_checkout_sessions_status_idx ON public.mock_checkout_sessions (status, created_at DESC);

ALTER TABLE public.mock_checkout_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own mock checkout sessions" ON public.mock_checkout_sessions;
CREATE POLICY "Users can read own mock checkout sessions" ON public.mock_checkout_sessions
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can read all mock checkout sessions" ON public.mock_checkout_sessions;
CREATE POLICY "Admins can read all mock checkout sessions" ON public.mock_checkout_sessions
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  );

DROP TRIGGER IF EXISTS mock_checkout_sessions_updated_at ON public.mock_checkout_sessions;
CREATE TRIGGER mock_checkout_sessions_updated_at
  BEFORE UPDATE ON public.mock_checkout_sessions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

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

  IF p_type NOT IN ('grant', 'admin_adjust', 'debit', 'refund', 'purchase') THEN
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

  IF p_type IN ('grant', 'refund', 'purchase') AND p_amount < 0 THEN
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

CREATE OR REPLACE FUNCTION public.complete_mock_checkout_session(
  p_session_id UUID,
  p_user_id UUID
)
RETURNS public.mock_checkout_sessions AS $$
DECLARE
  v_is_service_role BOOLEAN := auth.role() = 'service_role';
  v_session public.mock_checkout_sessions;
  v_transaction public.credit_transactions;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED';
  END IF;

  IF NOT v_is_service_role AND auth.uid() <> p_user_id THEN
    RAISE EXCEPTION 'MOCK_CHECKOUT_FORBIDDEN';
  END IF;

  SELECT * INTO v_session
  FROM public.mock_checkout_sessions
  WHERE id = p_session_id AND user_id = p_user_id
  FOR UPDATE;

  IF v_session.id IS NULL THEN
    RAISE EXCEPTION 'MOCK_CHECKOUT_NOT_FOUND';
  END IF;

  IF v_session.status = 'completed' THEN
    RETURN v_session;
  END IF;

  IF v_session.status <> 'pending' THEN
    RAISE EXCEPTION 'MOCK_CHECKOUT_NOT_PENDING';
  END IF;

  SELECT * INTO v_transaction FROM public.adjust_user_credits(
    v_session.user_id,
    v_session.credits,
    'purchase',
    'Mock checkout credit purchase',
    NULL,
    NULL,
    NULL,
    jsonb_build_object(
      'source', 'mock_checkout',
      'sessionId', v_session.id,
      'packageId', v_session.package_id,
      'amountUsd', v_session.amount_usd
    )
  );

  UPDATE public.mock_checkout_sessions
  SET
    status = 'completed',
    credit_transaction_id = v_transaction.id,
    completed_at = now()
  WHERE id = v_session.id
  RETURNING * INTO v_session;

  RETURN v_session;
END;
$$ LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public;
