-- Phase 2: AI Reader technical validation core
-- Creates the minimum tables needed for TXT upload, parsing, translation, glossary, and AI job metrics.

CREATE TABLE IF NOT EXISTS public.reader_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  original_filename TEXT NOT NULL,
  storage_path TEXT,
  file_size INTEGER NOT NULL DEFAULT 0 CHECK (file_size >= 0),
  char_count INTEGER NOT NULL DEFAULT 0 CHECK (char_count >= 0),
  chapter_count INTEGER NOT NULL DEFAULT 0 CHECK (chapter_count >= 0),
  status TEXT NOT NULL DEFAULT 'uploaded' CHECK (status IN ('uploaded', 'parsing', 'parsed', 'failed')),
  parse_error TEXT,
  parse_started_at TIMESTAMPTZ,
  parsed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reader_chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.reader_projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  chapter_number INTEGER NOT NULL CHECK (chapter_number > 0),
  title TEXT NOT NULL,
  original_text TEXT NOT NULL,
  original_char_count INTEGER NOT NULL DEFAULT 0 CHECK (original_char_count >= 0),
  estimated_tokens INTEGER NOT NULL DEFAULT 0 CHECK (estimated_tokens >= 0),
  translation_status TEXT NOT NULL DEFAULT 'pending' CHECK (translation_status IN ('pending', 'translating', 'translated', 'failed')),
  translated_text TEXT,
  translation_error TEXT,
  translated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, chapter_number)
);

CREATE TABLE IF NOT EXISTS public.project_glossary_terms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.reader_projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  term_zh TEXT NOT NULL,
  term_en TEXT NOT NULL,
  explanation TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'ai',
  confidence NUMERIC(3, 2) NOT NULL DEFAULT 0.70 CHECK (confidence >= 0 AND confidence <= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, term_zh)
);

CREATE TABLE IF NOT EXISTS public.ai_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.reader_projects(id) ON DELETE CASCADE,
  chapter_id UUID REFERENCES public.reader_chapters(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  job_type TEXT NOT NULL CHECK (job_type IN ('translate_chapter', 'extract_glossary')),
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'completed', 'failed')),
  prompt_tokens INTEGER NOT NULL DEFAULT 0 CHECK (prompt_tokens >= 0),
  completion_tokens INTEGER NOT NULL DEFAULT 0 CHECK (completion_tokens >= 0),
  estimated_prompt_tokens INTEGER NOT NULL DEFAULT 0 CHECK (estimated_prompt_tokens >= 0),
  estimated_completion_tokens INTEGER NOT NULL DEFAULT 0 CHECK (estimated_completion_tokens >= 0),
  duration_ms INTEGER NOT NULL DEFAULT 0 CHECK (duration_ms >= 0),
  retry_count INTEGER NOT NULL DEFAULT 0 CHECK (retry_count >= 0),
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reader_projects_user_created_idx ON public.reader_projects (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS reader_projects_status_idx ON public.reader_projects (status);
CREATE INDEX IF NOT EXISTS reader_chapters_project_number_idx ON public.reader_chapters (project_id, chapter_number);
CREATE INDEX IF NOT EXISTS reader_chapters_user_status_idx ON public.reader_chapters (user_id, translation_status);
CREATE INDEX IF NOT EXISTS project_glossary_terms_project_idx ON public.project_glossary_terms (project_id);
CREATE INDEX IF NOT EXISTS ai_jobs_user_created_idx ON public.ai_jobs (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS ai_jobs_project_status_idx ON public.ai_jobs (project_id, status);

ALTER TABLE public.reader_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reader_chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_glossary_terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_jobs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own reader projects" ON public.reader_projects;
CREATE POLICY "Users can read own reader projects" ON public.reader_projects
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own reader projects" ON public.reader_projects;
CREATE POLICY "Users can insert own reader projects" ON public.reader_projects
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own reader projects" ON public.reader_projects;
CREATE POLICY "Users can update own reader projects" ON public.reader_projects
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own reader projects" ON public.reader_projects;
CREATE POLICY "Users can delete own reader projects" ON public.reader_projects
  FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can read own reader chapters" ON public.reader_chapters;
CREATE POLICY "Users can read own reader chapters" ON public.reader_chapters
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own reader chapters" ON public.reader_chapters;
CREATE POLICY "Users can insert own reader chapters" ON public.reader_chapters
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own reader chapters" ON public.reader_chapters;
CREATE POLICY "Users can update own reader chapters" ON public.reader_chapters
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own reader chapters" ON public.reader_chapters;
CREATE POLICY "Users can delete own reader chapters" ON public.reader_chapters
  FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can read own glossary terms" ON public.project_glossary_terms;
CREATE POLICY "Users can read own glossary terms" ON public.project_glossary_terms
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own glossary terms" ON public.project_glossary_terms;
CREATE POLICY "Users can insert own glossary terms" ON public.project_glossary_terms
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own glossary terms" ON public.project_glossary_terms;
CREATE POLICY "Users can update own glossary terms" ON public.project_glossary_terms
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own glossary terms" ON public.project_glossary_terms;
CREATE POLICY "Users can delete own glossary terms" ON public.project_glossary_terms
  FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can read own ai jobs" ON public.ai_jobs;
CREATE POLICY "Users can read own ai jobs" ON public.ai_jobs
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own ai jobs" ON public.ai_jobs;
CREATE POLICY "Users can insert own ai jobs" ON public.ai_jobs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own ai jobs" ON public.ai_jobs;
CREATE POLICY "Users can update own ai jobs" ON public.ai_jobs
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own ai jobs" ON public.ai_jobs;
CREATE POLICY "Users can delete own ai jobs" ON public.ai_jobs
  FOR DELETE USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS reader_projects_updated_at ON public.reader_projects;
CREATE TRIGGER reader_projects_updated_at
  BEFORE UPDATE ON public.reader_projects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS reader_chapters_updated_at ON public.reader_chapters;
CREATE TRIGGER reader_chapters_updated_at
  BEFORE UPDATE ON public.reader_chapters
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS project_glossary_terms_updated_at ON public.project_glossary_terms;
CREATE TRIGGER project_glossary_terms_updated_at
  BEFORE UPDATE ON public.project_glossary_terms
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS ai_jobs_updated_at ON public.ai_jobs;
CREATE TRIGGER ai_jobs_updated_at
  BEFORE UPDATE ON public.ai_jobs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('reader_uploads', 'reader_uploads', false, 5242880, ARRAY['text/plain'])
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['text/plain'];

DROP POLICY IF EXISTS "Users can read own reader uploads" ON storage.objects;
CREATE POLICY "Users can read own reader uploads" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'reader_uploads'
    AND auth.uid()::TEXT = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can insert own reader uploads" ON storage.objects;
CREATE POLICY "Users can insert own reader uploads" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'reader_uploads'
    AND auth.uid()::TEXT = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can update own reader uploads" ON storage.objects;
CREATE POLICY "Users can update own reader uploads" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'reader_uploads'
    AND auth.uid()::TEXT = (storage.foldername(name))[1]
  ) WITH CHECK (
    bucket_id = 'reader_uploads'
    AND auth.uid()::TEXT = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can delete own reader uploads" ON storage.objects;
CREATE POLICY "Users can delete own reader uploads" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'reader_uploads'
    AND auth.uid()::TEXT = (storage.foldername(name))[1]
  );
