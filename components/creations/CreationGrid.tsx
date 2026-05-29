import type { CreationWithMedia } from "@/lib/creations/types";
import { CreationCard } from "./CreationCard";

export function CreationGrid({
  creations,
}: {
  creations: CreationWithMedia[];
}) {
  if (creations.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-neutral-300 bg-white/70 p-10 text-center dark:border-neutral-800 dark:bg-neutral-950/70">
        <h2 className="text-xl font-semibold text-neutral-950 dark:text-white">
          No approved creations yet
        </h2>
        <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
          New uploads appear here after admin review.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {creations.map((creation) => (
        <CreationCard key={creation.id} creation={creation} />
      ))}
    </div>
  );
}
