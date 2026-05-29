import { cn } from "@/lib/utils";

export function LoadingSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-2xl bg-neutral-200/70 dark:bg-neutral-800/70",
        className
      )}
    />
  );
}
