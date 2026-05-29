interface ReadingProgressIndicatorProps {
  value: number;
  label: string;
}

export function ReadingProgressIndicator({
  value,
  label,
}: ReadingProgressIndicatorProps) {
  const safeValue = Math.min(Math.max(value, 0), 100);

  return (
    <div className="rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
        <span>{label}</span>
        <span>{Math.round(safeValue)}%</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  );
}
