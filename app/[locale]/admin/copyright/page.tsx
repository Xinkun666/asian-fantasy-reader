import { EmptyState } from "@/components/ui/EmptyState";
import { getAdminStatus } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

interface CopyrightReportRow {
  id: string;
  reporter_name: string;
  reporter_email: string;
  rights_holder: string;
  work_title: string;
  infringing_url: string;
  description: string;
  status: string;
  created_at: string;
}

export default async function AdminCopyrightPage() {
  const status = await getAdminStatus();

  if (!status.configured) {
    return (
      <EmptyState
        title="Copyright reports unavailable"
        description="Supabase is not configured."
      />
    );
  }

  if (!status.isAdmin) {
    return (
      <EmptyState
        title="Admin required"
        description="You need admin access to review copyright reports."
      />
    );
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("copyright_reports")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  const reports = (data ?? []) as CopyrightReportRow[];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
          Phase 6
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
          Copyright reports
        </h1>
        <p className="mt-2 text-neutral-600 dark:text-neutral-400">
          Review copyright and DMCA-style reports submitted through the public
          legal page.
        </p>
      </div>
      <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
        {reports.length === 0 ? (
          <p className="text-sm text-neutral-500">No reports yet.</p>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <article
                key={report.id}
                className="rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-bold text-neutral-950 dark:text-white">
                    {report.work_title}
                  </h2>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500 dark:bg-neutral-950">
                    {report.status}
                  </span>
                </div>
                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                  Reporter: {report.reporter_name} ({report.reporter_email}) ·
                  Rights holder: {report.rights_holder}
                </p>
                <a
                  className="mt-2 block break-all text-sm font-semibold text-amber-700 dark:text-amber-300"
                  href={report.infringing_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {report.infringing_url}
                </a>
                <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
                  {report.description}
                </p>
                <p className="mt-3 text-xs text-neutral-500">
                  Submitted {new Date(report.created_at).toLocaleString()}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
