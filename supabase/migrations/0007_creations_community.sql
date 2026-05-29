-- Phase 7: MVP fan creations community.

CREATE TABLE IF NOT EXISTS public.creations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  book_id UUID REFERENCES public.books(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'audio', 'video')),
  media_path TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT NOT NULL DEFAULT '',
  like_count INTEGER NOT NULL DEFAULT 0 CHECK (like_count >= 0),
  comment_count INTEGER NOT NULL DEFAULT 0 CHECK (comment_count >= 0),
  report_count INTEGER NOT NULL DEFAULT 0 CHECK (report_count >= 0),
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.creation_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creation_id UUID NOT NULL REFERENCES public.creations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (creation_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.creation_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creation_id UUID NOT NULL REFERENCES public.creations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1200),
  status TEXT NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'hidden')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.creation_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creation_id UUID NOT NULL REFERENCES public.creations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewing', 'resolved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS creations_status_created_idx ON public.creations (status, created_at DESC);
CREATE INDEX IF NOT EXISTS creations_book_status_idx ON public.creations (book_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS creations_user_created_idx ON public.creations (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS creation_comments_creation_created_idx ON public.creation_comments (creation_id, created_at ASC);
CREATE INDEX IF NOT EXISTS creation_reports_status_created_idx ON public.creation_reports (status, created_at DESC);

ALTER TABLE public.creations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creation_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creation_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creation_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read approved creations" ON public.creations;
CREATE POLICY "Anyone can read approved creations" ON public.creations
  FOR SELECT USING (status = 'approved');

DROP POLICY IF EXISTS "Users can read own creations" ON public.creations;
CREATE POLICY "Users can read own creations" ON public.creations
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert pending creations" ON public.creations;
CREATE POLICY "Users can insert pending creations" ON public.creations
  FOR INSERT WITH CHECK (auth.uid() = user_id AND status = 'pending');

DROP POLICY IF EXISTS "Users can update own non-approved creations" ON public.creations;
CREATE POLICY "Users can update own non-approved creations" ON public.creations
  FOR UPDATE USING (auth.uid() = user_id AND status IN ('pending', 'rejected'))
  WITH CHECK (auth.uid() = user_id AND status = 'pending');

DROP POLICY IF EXISTS "Admins can manage creations" ON public.creations;
CREATE POLICY "Admins can manage creations" ON public.creations
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  );

DROP POLICY IF EXISTS "Anyone can read creation likes" ON public.creation_likes;
CREATE POLICY "Anyone can read creation likes" ON public.creation_likes
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can like creations" ON public.creation_likes;
CREATE POLICY "Users can like creations" ON public.creation_likes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can unlike creations" ON public.creation_likes;
CREATE POLICY "Users can unlike creations" ON public.creation_likes
  FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Anyone can read visible comments on approved creations" ON public.creation_comments;
CREATE POLICY "Anyone can read visible comments on approved creations" ON public.creation_comments
  FOR SELECT USING (
    status = 'visible'
    AND EXISTS (
      SELECT 1 FROM public.creations
      WHERE creations.id = creation_comments.creation_id
      AND creations.status = 'approved'
    )
  );

DROP POLICY IF EXISTS "Users can comment on creations" ON public.creation_comments;
CREATE POLICY "Users can comment on creations" ON public.creation_comments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own comments" ON public.creation_comments;
CREATE POLICY "Users can delete own comments" ON public.creation_comments
  FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can manage comments" ON public.creation_comments;
CREATE POLICY "Admins can manage comments" ON public.creation_comments
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  );

DROP POLICY IF EXISTS "Users can create reports" ON public.creation_reports;
CREATE POLICY "Users can create reports" ON public.creation_reports
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can read own reports" ON public.creation_reports;
CREATE POLICY "Users can read own reports" ON public.creation_reports
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can manage reports" ON public.creation_reports;
CREATE POLICY "Admins can manage reports" ON public.creation_reports
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  );

DROP TRIGGER IF EXISTS creations_updated_at ON public.creations;
CREATE TRIGGER creations_updated_at
  BEFORE UPDATE ON public.creations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS creation_comments_updated_at ON public.creation_comments;
CREATE TRIGGER creation_comments_updated_at
  BEFORE UPDATE ON public.creation_comments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS creation_reports_updated_at ON public.creation_reports;
CREATE TRIGGER creation_reports_updated_at
  BEFORE UPDATE ON public.creation_reports
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'creation_uploads',
  'creation_uploads',
  false,
  104857600,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'audio/mpeg', 'audio/wav', 'audio/mp4', 'video/mp4', 'video/webm', 'video/quicktime']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 104857600,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'audio/mpeg', 'audio/wav', 'audio/mp4', 'video/mp4', 'video/webm', 'video/quicktime'];

DROP POLICY IF EXISTS "Users can read own creation uploads" ON storage.objects;
CREATE POLICY "Users can read own creation uploads" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'creation_uploads'
    AND auth.uid()::TEXT = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can insert own creation uploads" ON storage.objects;
CREATE POLICY "Users can insert own creation uploads" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'creation_uploads'
    AND auth.uid()::TEXT = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can delete own creation uploads" ON storage.objects;
CREATE POLICY "Users can delete own creation uploads" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'creation_uploads'
    AND auth.uid()::TEXT = (storage.foldername(name))[1]
  );
