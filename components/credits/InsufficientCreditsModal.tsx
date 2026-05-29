"use client";

import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";

interface InsufficientCreditsModalProps {
  open: boolean;
  requiredCredits: number;
  balance: number | null;
  onClose: () => void;
  labels: {
    title: string;
    description: string;
    close: string;
  };
}

export function InsufficientCreditsModal({
  open,
  requiredCredits,
  balance,
  onClose,
  labels,
}: InsufficientCreditsModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-neutral-950/60 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl dark:bg-neutral-950">
        <h2 className="text-2xl font-black text-neutral-950 dark:text-white">
          {labels.title}
        </h2>
        <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
          {labels.description}
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-900">
            <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">
              Required
            </p>
            <p className="mt-2 text-2xl font-black text-neutral-950 dark:text-white">
              {requiredCredits.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-900">
            <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">
              Balance
            </p>
            <p className="mt-2 text-2xl font-black text-neutral-950 dark:text-white">
              {(balance ?? 0).toLocaleString()}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Link
            href="/pricing"
            className="inline-flex h-9 items-center justify-center rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            Buy credits
          </Link>
          <Button type="button" onClick={onClose}>
            {labels.close}
          </Button>
        </div>
      </div>
    </div>
  );
}
