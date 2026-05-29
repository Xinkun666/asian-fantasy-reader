import { CREDIT_PACKAGES } from "@/lib/pricing/packages";
import { PricingCard } from "./PricingCard";

export function PricingGrid() {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {CREDIT_PACKAGES.map((creditPackage) => (
        <PricingCard key={creditPackage.id} creditPackage={creditPackage} />
      ))}
    </div>
  );
}
