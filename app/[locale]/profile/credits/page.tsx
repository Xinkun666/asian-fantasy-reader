import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CreditBalance } from "@/components/credits/CreditBalance";
import { CreditTransactionList } from "@/components/credits/CreditTransactionList";
import { EmptyState } from "@/components/ui/EmptyState";
import { UsageLimitWarning } from "@/components/ui/UsageLimitWarning";
import { getAuthStatus } from "@/lib/auth/user";
import { getCreditAccountForCurrentUser } from "@/lib/credits/ledger";
import { getDailyTokenUsage } from "@/lib/credits/usage";
import { createClient } from "@/lib/supabase/server";
import type { CreditTransaction } from "@/lib/credits/types";

export default async function ProfileCreditsPage() {
  const t = await getTranslations("credits");
  const common = await getTranslations("common");
  const auth = await getAuthStatus();

  if (!auth.configured) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <EmptyState title={t("title")} description={t("notConfigured")} />
      </div>
    );
  }

  if (!auth.authenticated || !auth.user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <EmptyState
          title={t("title")}
          description={t("loginRequired")}
          action={
            <Link
              href="/login?redirect=/profile/credits"
              className="inline-flex rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white dark:bg-white dark:text-neutral-950"
            >
              {common("login")}
            </Link>
          }
        />
      </div>
    );
  }

  const account = await getCreditAccountForCurrentUser();
  const usage = await getDailyTokenUsage(auth.user.id);
  const supabase = await createClient();
  const { data } = await supabase
    .from("credit_transactions")
    .select("*")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
          {t("eyebrow")}
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
          {t("title")}
        </h1>
      </div>
      <div className="space-y-6">
        <UsageLimitWarning
          usage={usage}
          labels={{
            title: t("usageWarningTitle"),
            description: t("usageWarningDescription"),
          }}
        />
        <CreditBalance
          balance={account.account?.creditBalance ?? 0}
          usage={usage}
          labels={{
            title: t("balanceTitle"),
            balance: t("balance"),
            dailyUsage: t("dailyUsage"),
            remaining: t("remainingTokens"),
          }}
        />
        <CreditTransactionList
          transactions={(data ?? []) as CreditTransaction[]}
          labels={{
            title: t("transactionsTitle"),
            empty: t("transactionsEmpty"),
          }}
        />
      </div>
    </div>
  );
}
