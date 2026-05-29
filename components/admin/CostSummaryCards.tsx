interface CostSummaryCardsProps {
  summary: {
    todayCostUsd: number;
    monthCostUsd: number;
    totalCostUsd: number;
    totalTokens: number;
    totalCredits: number;
  };
}

export function CostSummaryCards({ summary }: CostSummaryCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-5">
      <Card label="Today" value={`$${summary.todayCostUsd.toFixed(4)}`} />
      <Card label="This month" value={`$${summary.monthCostUsd.toFixed(4)}`} />
      <Card label="Total cost" value={`$${summary.totalCostUsd.toFixed(4)}`} />
      <Card label="Tokens" value={summary.totalTokens.toLocaleString()} />
      <Card label="Credits" value={summary.totalCredits.toLocaleString()} />
    </div>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
        {label}
      </p>
      <p className="mt-3 text-2xl font-black text-neutral-950 dark:text-white">
        {value}
      </p>
    </div>
  );
}
