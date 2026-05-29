import { cn } from "@/lib/utils";
import type { TranslationStatus } from "@/lib/reader/types";

interface TranslationStatusBadgeProps {
  status: TranslationStatus;
}

const toneByStatus: Record<TranslationStatus, string> = {
  pending:
    "border-neutral-200 bg-neutral-100 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300",
  translating:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
  translated:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300",
  failed:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300",
};

export function TranslationStatusBadge({
  status,
}: TranslationStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold capitalize",
        toneByStatus[status]
      )}
    >
      {status}
    </span>
  );
}
