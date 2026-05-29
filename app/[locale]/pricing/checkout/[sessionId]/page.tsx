import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { EmptyState } from "@/components/ui/EmptyState";
import { MockCheckoutCompleteButton } from "@/components/pricing/MockCheckoutCompleteButton";
import { getAuthStatus } from "@/lib/auth/user";
import { getMockCheckoutSessionForCurrentUser } from "@/lib/pricing/mock-checkout";

export const metadata: Metadata = {
  title: "Mock Checkout - Chinese Fantasy Reader",
};

export default async function MockCheckoutPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const auth = await getAuthStatus();
  const { sessionId } = await params;

  if (!auth.configured) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <EmptyState
          title="Checkout unavailable"
          description="Supabase is not configured, so mock checkout cannot load."
        />
      </div>
    );
  }

  if (!auth.authenticated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <EmptyState
          title="Log in to continue"
          description="Credit purchases are tied to your Reader account."
          action={
            <Link
              href={`/login?redirect=/pricing/checkout/${sessionId}`}
              className="rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white dark:bg-white dark:text-neutral-950"
            >
              Log in
            </Link>
          }
        />
      </div>
    );
  }

  const session = await getMockCheckoutSessionForCurrentUser(sessionId);

  if (!session) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <EmptyState
          title="Checkout session not found"
          description="This mock checkout session may have expired or belongs to a different account."
          action={
            <Link
              href="/pricing"
              className="rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white dark:bg-white dark:text-neutral-950"
            >
              Back to pricing
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <section className="rounded-[2rem] border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
          Mock Checkout
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
          Confirm credit purchase
        </h1>
        <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
          No real money is charged. Completing this mock checkout adds credits
          through the same ledger path used by real purchases later.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Metric label="Package" value={session.package_id} />
          <Metric label="Credits" value={session.credits.toLocaleString()} />
          <Metric
            label="Amount"
            value={`$${Number(session.amount_usd).toFixed(2)}`}
          />
        </div>
        <div className="mt-8">
          {session.status === "completed" ? (
            <Link
              href={`/pricing/success?session=${session.id}`}
              className="inline-flex w-full justify-center rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white dark:bg-white dark:text-neutral-950"
            >
              View success page
            </Link>
          ) : (
            <MockCheckoutCompleteButton sessionId={session.id} />
          )}
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-900">
      <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">
        {label}
      </p>
      <p className="mt-2 text-xl font-black text-neutral-950 dark:text-white">
        {value}
      </p>
    </div>
  );
}
