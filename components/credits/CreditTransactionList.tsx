import type { CreditTransaction } from "@/lib/credits/types";

interface CreditTransactionListProps {
  transactions: CreditTransaction[];
  labels: {
    title: string;
    empty: string;
  };
}

export function CreditTransactionList({
  transactions,
  labels,
}: CreditTransactionListProps) {
  return (
    <section className="rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <h2 className="text-2xl font-black tracking-tight text-neutral-950 dark:text-white">
        {labels.title}
      </h2>
      {transactions.length === 0 ? (
        <p className="mt-4 text-neutral-500 dark:text-neutral-400">
          {labels.empty}
        </p>
      ) : (
        <div className="mt-5 divide-y divide-neutral-100 dark:divide-neutral-900">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-center justify-between gap-4 py-4"
            >
              <div>
                <p className="font-semibold capitalize text-neutral-950 dark:text-white">
                  {transaction.type.replace("_", " ")}
                </p>
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                  {transaction.description || "-"} ·{" "}
                  {new Date(transaction.created_at).toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <p
                  className={
                    transaction.amount >= 0
                      ? "font-black text-emerald-600"
                      : "font-black text-red-600"
                  }
                >
                  {transaction.amount >= 0 ? "+" : ""}
                  {transaction.amount.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  {transaction.balance_after.toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
