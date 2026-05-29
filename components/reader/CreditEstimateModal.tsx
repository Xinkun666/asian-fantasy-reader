"use client";

import { Button } from "@/components/ui/Button";

interface CreditEstimateModalProps {
  open: boolean;
  selectedCount: number;
  estimatedTokens: number;
  estimatedCredits: number;
  balance: number | null;
  onClose: () => void;
  onConfirm: () => void;
  labels: {
    title: string;
    description: string;
    confirm: string;
    cancel: string;
    chapters: string;
    tokens: string;
    credits: string;
    balance: string;
  };
}

export function CreditEstimateModal({
  open,
  selectedCount,
  estimatedTokens,
  estimatedCredits,
  balance,
  onClose,
  onConfirm,
  labels,
}: CreditEstimateModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-neutral-950/60 px-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-[2rem] bg-white p-6 shadow-2xl dark:bg-neutral-950">
        <h2 className="text-2xl font-black text-neutral-950 dark:text-white">
          {labels.title}
        </h2>
        <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
          {labels.description}
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Metric
            label={labels.chapters}
            value={selectedCount.toLocaleString()}
          />
          <Metric
            label={labels.tokens}
            value={`~${estimatedTokens.toLocaleString()}`}
          />
          <Metric
            label={labels.credits}
            value={estimatedCredits.toLocaleString()}
          />
          <Metric
            label={labels.balance}
            value={(balance ?? 0).toLocaleString()}
          />
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            {labels.cancel}
          </Button>
          <Button type="button" onClick={onConfirm}>
            {labels.confirm}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-900">
      <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-black text-neutral-950 dark:text-white">
        {value}
      </p>
    </div>
  );
}
