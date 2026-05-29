import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-3xl border border-dashed border-neutral-300 bg-white/70 p-10 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-950/70">
      <h2 className="text-xl font-semibold text-neutral-950 dark:text-white">
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-neutral-600 dark:text-neutral-400">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
