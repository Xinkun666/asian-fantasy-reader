-- Phase 1: Books discovery platform
-- Chinese Fantasy AI Reader

CREATE TABLE IF NOT EXISTS public.books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title_zh TEXT NOT NULL,
  title_en TEXT NOT NULL,
  author_name TEXT NOT NULL,
  source_platform TEXT,
  source_url TEXT,
  cover_url TEXT,
  status TEXT NOT NULL DEFAULT 'ongoing' CHECK (status IN ('ongoing', 'completed', 'hiatus')),
  word_count INTEGER NOT NULL DEFAULT 0 CHECK (word_count >= 0),
  chapter_count INTEGER NOT NULL DEFAULT 0 CHECK (chapter_count >= 0),
  language TEXT NOT NULL DEFAULT 'zh',
  original_country TEXT NOT NULL DEFAULT 'CN',
  synopsis_en TEXT NOT NULL,
  synopsis_zh TEXT NOT NULL,
  genres TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  rating_avg NUMERIC(3, 2) NOT NULL DEFAULT 0 CHECK (rating_avg >= 0 AND rating_avg <= 5),
  rating_count INTEGER NOT NULL DEFAULT 0 CHECK (rating_count >= 0),
  view_count INTEGER NOT NULL DEFAULT 0 CHECK (view_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS books_slug_idx ON public.books (slug);
CREATE INDEX IF NOT EXISTS books_status_idx ON public.books (status);
CREATE INDEX IF NOT EXISTS books_view_count_idx ON public.books (view_count DESC);
CREATE INDEX IF NOT EXISTS books_rating_avg_idx ON public.books (rating_avg DESC);
CREATE INDEX IF NOT EXISTS books_created_at_idx ON public.books (created_at DESC);
CREATE INDEX IF NOT EXISTS books_genres_gin_idx ON public.books USING GIN (genres);
CREATE INDEX IF NOT EXISTS books_tags_gin_idx ON public.books USING GIN (tags);
CREATE INDEX IF NOT EXISTS books_search_idx ON public.books USING GIN (
  to_tsvector('simple', title_en || ' ' || title_zh || ' ' || author_name)
);

ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read books" ON public.books;
CREATE POLICY "Public can read books" ON public.books
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can insert books" ON public.books;
CREATE POLICY "Admins can insert books" ON public.books
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.users
      WHERE users.id = auth.uid()
        AND users.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Admins can update books" ON public.books;
CREATE POLICY "Admins can update books" ON public.books
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1
      FROM public.users
      WHERE users.id = auth.uid()
        AND users.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.users
      WHERE users.id = auth.uid()
        AND users.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Admins can delete books" ON public.books;
CREATE POLICY "Admins can delete books" ON public.books
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1
      FROM public.users
      WHERE users.id = auth.uid()
        AND users.role = 'admin'
    )
  );

DROP TRIGGER IF EXISTS books_updated_at ON public.books;
CREATE TRIGGER books_updated_at
  BEFORE UPDATE ON public.books
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
