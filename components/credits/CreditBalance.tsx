import type { DailyUsageSummary } from "@/lib/credits/usage";

interface CreditBalanceProps {
  balance: number;
  usage: DailyUsageSummary;
  labels: {
    title: string;
    balance: string;
    dailyUsage: string;
    remaining: string;
  };
}

export function CreditBalance({ balance, usage, labels }: CreditBalanceProps) {
  return (
    <section className="rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <h2 className="text-2xl font-black tracking-tight text-neutral-950 dark:text-white">
        {labels.title}
      </h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Stat label={labels.balance} value={balance.toLocaleString()} />
        <Stat
          label={labels.dailyUsage}
          value={`${usage.usedTokens.toLocaleString()} / ${usage.dailyTokenLimit.toLocaleString()}`}
        />
        <Stat
          label={labels.remaining}
          value={usage.remainingTokens.toLocaleString()}
        />
      </div>
      <div className="mt-5 h-3 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all"
          style={{ width: `${Math.min(usage.usagePercent, 100)}%` }}
        />
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-900">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-black text-neutral-950 dark:text-white">
        {value}
      </p>
    </div>
  );
}
