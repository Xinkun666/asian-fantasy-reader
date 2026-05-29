import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { CreationGrid } from "@/components/creations/CreationGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import { listApprovedCreations } from "@/lib/creations/data";

export const metadata: Metadata = {
  title: "Fan Creations - Chinese Fantasy Reader",
  description:
    "Browse approved fan art, audio, and video inspired by Chinese fantasy novels.",
  openGraph: {
    title: "Fan Creations - Chinese Fantasy Reader",
    description:
      "Community fan creations for Chinese web novels, xuanhuan, xianxia, and wuxia.",
  },
};

export default async function CreationsPage() {
  if (!hasSupabaseConfig()) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <EmptyState
          title="Fan creations need Supabase"
          description="Configure Supabase and run Phase 7 migrations before using the community."
        />
      </div>
    );
  }

  const creations = await listApprovedCreations({ limit: 24 });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <section className="mb-8 flex flex-col justify-between gap-4 rounded-[2rem] bg-neutral-950 p-8 text-white shadow-2xl sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-200">
            Phase 7 Community MVP
          </p>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-6xl">
            Fan creations
          </h1>
          <p className="mt-4 max-w-2xl text-neutral-300">
            Browse approved fan art, audio, and video. AI creation tools are
            reserved as a Coming Soon entry for a later phase.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/creations/new"
            className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-neutral-950"
          >
            Submit creation
          </Link>
          <span className="rounded-2xl border border-white/20 px-5 py-3 text-sm font-semibold text-white/70">
            AI generation coming soon
          </span>
        </div>
      </section>
      <CreationGrid creations={creations} />
    </div>
  );
}
