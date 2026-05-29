import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { PricingGrid } from "@/components/pricing/PricingGrid";
import { CreditCostTable } from "@/components/pricing/CreditCostTable";

export const metadata: Metadata = {
  title: "Pricing - Chinese Fantasy Reader",
  description:
    "Buy mock Reader credits for Chinese webnovel translation, glossary extraction, recaps, and character tools.",
  openGraph: {
    title: "Pricing - Chinese Fantasy Reader",
    description:
      "Mock checkout credit packs for the Chinese Fantasy Reader MVP.",
  },
};

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <section className="relative overflow-hidden rounded-[2.5rem] bg-neutral-950 p-8 text-white shadow-2xl lg:p-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(245,158,11,0.35),transparent_32%),radial-gradient(circle_at_90%_20%,rgba(20,184,166,0.2),transparent_26%)]" />
        <div className="relative max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-200">
            Phase 5 Mock Checkout
          </p>
          <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-6xl">
            Buy Reader credits
          </h1>
          <p className="mt-5 text-lg leading-8 text-neutral-300">
            This MVP uses mock checkout instead of real Stripe. It is available
            in every environment for testing and clearly marked so it is not
            confused with live payment.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/profile/credits"
              className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-neutral-950"
            >
              View credits
            </Link>
            <Link
              href="/reader"
              className="rounded-2xl border border-white/20 px-5 py-3 text-sm font-semibold text-white"
            >
              Open Reader
            </Link>
          </div>
        </div>
      </section>
      <section className="mt-8">
        <PricingGrid />
      </section>
      <section className="mt-8">
        <CreditCostTable />
      </section>
    </div>
  );
}
