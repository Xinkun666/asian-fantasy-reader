import { CreationReviewActions } from "@/components/admin/CreationReviewActions";
import { CreationMedia } from "@/components/creations/CreationMedia";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAdminStatus } from "@/lib/auth/admin";
import { listAdminCreations } from "@/lib/creations/data";

export default async function AdminCreationsPage() {
  const status = await getAdminStatus();

  if (!status.configured) {
    return (
      <EmptyState
        title="Creation review unavailable"
        description="Supabase is not configured."
      />
    );
  }

  if (!status.isAdmin) {
    return (
      <EmptyState
        title="Admin required"
        description="You need admin access to review community creations."
      />
    );
  }

  const creations = await listAdminCreations();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
          Phase 7
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
          Creation review
        </h1>
        <p className="mt-2 text-neutral-600 dark:text-neutral-400">
          Approve or reject community uploads. Only approved creations appear
          publicly.
        </p>
      </div>
      {creations.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-neutral-300 bg-white/70 p-10 text-center dark:border-neutral-800 dark:bg-neutral-950/70">
          <h2 className="text-xl font-semibold text-neutral-950 dark:text-white">
            No creations yet
          </h2>
          <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
            User submissions will appear here after upload.
          </p>
        </section>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {creations.map((creation) => (
            <article
              key={creation.id}
              className="rounded-[2rem] border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950"
            >
              <CreationMedia creation={creation} />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-black text-neutral-950 dark:text-white">
                  {creation.title}
                </h2>
                <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500 dark:bg-neutral-900">
                  {creation.status}
                </span>
              </div>
              <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
                {creation.description || "No description."}
              </p>
              <p className="mt-3 text-xs text-neutral-500">
                {creation.media_type} · {creation.like_count} likes ·{" "}
                {creation.report_count} reports
              </p>
              <CreationReviewActions creationId={creation.id} />
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
