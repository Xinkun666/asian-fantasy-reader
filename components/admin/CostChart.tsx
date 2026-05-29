interface CostChartProps {
  rows: Array<{
    key: string;
    costUsd: number;
    tokens: number;
    credits: number;
    calls: number;
  }>;
  title: string;
}

export function CostChart({ rows, title }: CostChartProps) {
  const max = Math.max(...rows.map((row) => row.costUsd), 0.000001);

  return (
    <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <h2 className="text-xl font-bold text-neutral-950 dark:text-white">
        {title}
      </h2>
      <div className="mt-5 space-y-3">
        {rows.length === 0 ? (
          <p className="text-sm text-neutral-500">No usage yet.</p>
        ) : (
          rows.map((row) => (
            <div key={row.key}>
              <div className="mb-1 flex justify-between gap-3 text-xs text-neutral-500">
                <span>{row.key}</span>
                <span>
                  ${row.costUsd.toFixed(4)} · {row.tokens.toLocaleString()}{" "}
                  tokens
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                <div
                  className="h-full rounded-full bg-amber-500"
                  style={{ width: `${(row.costUsd / max) * 100}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
