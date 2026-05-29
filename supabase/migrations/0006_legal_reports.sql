-- Phase 6: Copyright/DMCA style reports.

CREATE TABLE IF NOT EXISTS public.copyright_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_name TEXT NOT NULL,
  reporter_email TEXT NOT NULL,
  rights_holder TEXT NOT NULL,
  work_title TEXT NOT NULL,
  infringing_url TEXT NOT NULL,
  description TEXT NOT NULL,
  good_faith BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewing', 'resolved', 'rejected')),
  admin_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS copyright_reports_status_created_idx ON public.copyright_reports (status, created_at DESC);
CREATE INDEX IF NOT EXISTS copyright_reports_email_idx ON public.copyright_reports (reporter_email);

ALTER TABLE public.copyright_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can submit copyright reports" ON public.copyright_reports;
CREATE POLICY "Anyone can submit copyright reports" ON public.copyright_reports
  FOR INSERT WITH CHECK (good_faith = true);

DROP POLICY IF EXISTS "Admins can read copyright reports" ON public.copyright_reports;
CREATE POLICY "Admins can read copyright reports" ON public.copyright_reports
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  );

DROP POLICY IF EXISTS "Admins can update copyright reports" ON public.copyright_reports;
CREATE POLICY "Admins can update copyright reports" ON public.copyright_reports
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
  );

DROP TRIGGER IF EXISTS copyright_reports_updated_at ON public.copyright_reports;
CREATE TRIGGER copyright_reports_updated_at
  BEFORE UPDATE ON public.copyright_reports
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
