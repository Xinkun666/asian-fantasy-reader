import { CostChart } from "@/components/admin/CostChart";
import { CostSummaryCards } from "@/components/admin/CostSummaryCards";
import { TokenUsageTable } from "@/components/admin/TokenUsageTable";
import { CacheStatsCard } from "@/components/admin/CacheStatsCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAdminStatus } from "@/lib/auth/admin";
import { getCostDashboardData } from "@/lib/credits/admin";

export default async function AdminCostsPage() {
  const status = await getAdminStatus();

  if (!status.configured) {
    return (
      <EmptyState
        title="Costs unavailable"
        description="Supabase is not configured."
      />
    );
  }

  if (!status.isAdmin) {
    return (
      <EmptyState
        title="Admin required"
        description="You need admin access to view costs."
      />
    );
  }

  const data = await getCostDashboardData();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
          Phase 4
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
          AI Cost Dashboard
        </h1>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1fr_220px]">
        <CostSummaryCards summary={data.summary} />
        <CacheStatsCard
          entries={data.cacheStats.entries}
          hits={data.cacheStats.hits}
        />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <CostChart rows={data.byDate} title="By date" />
        <CostChart rows={data.byJobType} title="By job type" />
        <CostChart rows={data.byProvider} title="By provider" />
        <CostChart rows={data.byProject} title="By project" />
        <CostChart rows={data.byUser} title="By user" />
      </div>
      <TokenUsageTable logs={data.logs} />
    </div>
  );
}
