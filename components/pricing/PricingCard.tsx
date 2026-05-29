import type { CreditPackage } from "@/lib/pricing/packages";
import { CheckoutButton } from "./CheckoutButton";

export function PricingCard({
  creditPackage,
}: {
  creditPackage: CreditPackage;
}) {
  return (
    <article className="relative rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      {creditPackage.badge && (
        <span className="absolute right-5 top-5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-amber-800 dark:bg-amber-900/40 dark:text-amber-100">
          {creditPackage.badge}
        </span>
      )}
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500">
        {creditPackage.name}
      </p>
      <div className="mt-5 flex items-end gap-2">
        <span className="text-5xl font-black text-neutral-950 dark:text-white">
          ${creditPackage.amountUsd}
        </span>
        <span className="pb-2 text-sm text-neutral-500">mock payment</span>
      </div>
      <p className="mt-4 text-3xl font-black text-amber-700 dark:text-amber-200">
        {creditPackage.credits.toLocaleString()} credits
      </p>
      <p className="mt-3 min-h-12 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
        {creditPackage.description}
      </p>
      <div className="mt-6">
        <CheckoutButton packageId={creditPackage.id} />
      </div>
    </article>
  );
}
