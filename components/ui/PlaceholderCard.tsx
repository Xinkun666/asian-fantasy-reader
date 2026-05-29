import type { ReactNode } from "react";

interface PlaceholderCardProps {
  eyebrow?: string;
  title: string;
  description: string;
  icon?: ReactNode;
}

export function PlaceholderCard({
  eyebrow = "Coming Soon",
  title,
  description,
  icon,
}: PlaceholderCardProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-amber-200/70 bg-gradient-to-br from-amber-50 via-white to-stone-50 p-6 shadow-sm dark:border-amber-900/50 dark:from-amber-950/30 dark:via-neutral-950 dark:to-stone-950">
      <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-amber-300/20 blur-2xl" />
      <div className="relative flex items-start gap-4">
        {icon && (
          <div className="rounded-2xl bg-amber-100 p-3 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
            {icon}
          </div>
        )}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
            {eyebrow}
          </p>
          <h3 className="mt-2 text-lg font-semibold text-neutral-950 dark:text-white">
            {title}
          </h3>
          <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}
