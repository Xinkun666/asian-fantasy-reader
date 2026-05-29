export function CacheStatsCard({
  entries,
  hits,
}: {
  entries: number;
  hits: number;
}) {
  return (
    <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
        Cache
      </p>
      <p className="mt-3 text-2xl font-black text-neutral-950 dark:text-white">
        {entries.toLocaleString()} entries
      </p>
      <p className="mt-1 text-sm text-neutral-500">
        {hits.toLocaleString()} hits
      </p>
    </div>
  );
}
