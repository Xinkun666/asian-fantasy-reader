import type { DailyUsageSummary } from "@/lib/credits/usage";

interface UsageLimitWarningProps {
  usage: DailyUsageSummary;
  labels: {
    title: string;
    description: string;
  };
}

export function UsageLimitWarning({ usage, labels }: UsageLimitWarningProps) {
  if (!usage.alert) return null;

  return (
    <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
      <p className="font-bold">{labels.title}</p>
      <p className="mt-1 leading-6">
        {labels.description} {usage.usagePercent}%
      </p>
    </div>
  );
}
