import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAuthStatus } from "@/lib/auth/user";
import { getMockCheckoutSessionForCurrentUser } from "@/lib/pricing/mock-checkout";

export const metadata: Metadata = {
  title: "Payment Complete - Chinese Fantasy Reader",
};

export default async function PricingSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const auth = await getAuthStatus();
  const params = await searchParams;
  const sessionId = Array.isArray(params.session)
    ? params.session[0]
    : params.session;

  if (!auth.configured || !auth.authenticated || !sessionId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <EmptyState
          title="Credit purchase complete"
          description="Open your credits page to confirm the latest balance and purchase transaction."
          action={
            <Link
              href="/profile/credits"
              className="rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white dark:bg-white dark:text-neutral-950"
            >
              View credits
            </Link>
          }
        />
      </div>
    );
  }

  const session = await getMockCheckoutSessionForCurrentUser(sessionId);

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <section className="rounded-[2rem] border border-neutral-200 bg-white p-8 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-700 dark:text-emerald-300">
          Mock payment complete
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
          Credits added
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-neutral-600 dark:text-neutral-400">
          {session
            ? `${session.credits.toLocaleString()} credits were added with package ${session.package_id}. Repeating this success URL will not add credits again.`
            : "Open your credits page to confirm the latest balance and purchase transaction."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/profile/credits"
            className="rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white dark:bg-white dark:text-neutral-950"
          >
            View credits
          </Link>
          <Link
            href="/reader"
            className="rounded-2xl border border-neutral-200 px-5 py-3 text-sm font-semibold text-neutral-950 dark:border-neutral-800 dark:text-white"
          >
            Continue reading
          </Link>
        </div>
      </section>
    </div>
  );
}
