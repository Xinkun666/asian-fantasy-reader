export interface CreditPackage {
  id: string;
  name: string;
  description: string;
  amountUsd: number;
  credits: number;
  badge?: string;
}

export const CREDIT_PACKAGES: CreditPackage[] = [
  {
    id: "starter",
    name: "Starter Pack",
    description: "Good for trying chapter translation and glossary extraction.",
    amountUsd: 5,
    credits: 500,
  },
  {
    id: "reader",
    name: "Reader Pack",
    description: "Best for steady batch translation across a few books.",
    amountUsd: 10,
    credits: 1200,
    badge: "Most popular",
  },
  {
    id: "library",
    name: "Library Pack",
    description: "For heavier Reader usage and longer cultivation arcs.",
    amountUsd: 20,
    credits: 3000,
  },
];

export const CREDIT_COST_ROWS = [
  {
    task: "Chapter translation",
    estimate: "Varies by length",
    note: "Credits are reserved before each batch and unused credits are refunded.",
  },
  {
    task: "Glossary extraction",
    estimate: "Lower cost",
    note: "Scans project chapters and creates reusable terminology.",
  },
  {
    task: "Chapter recap",
    estimate: "Minimal",
    note: "Short summaries after translation.",
  },
  {
    task: "Character extraction",
    estimate: "Lower cost",
    note: "Builds a cast list from translated or source chapters.",
  },
];

export function getCreditPackage(packageId: string) {
  return CREDIT_PACKAGES.find((item) => item.id === packageId) ?? null;
}
