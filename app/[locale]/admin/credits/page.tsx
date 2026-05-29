import { AdminCreditAdjustForm } from "@/components/admin/AdminCreditAdjustForm";
import { CreditTransactionList } from "@/components/credits/CreditTransactionList";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAdminStatus } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import type { CreditTransaction } from "@/lib/credits/types";

export default async function AdminCreditsPage() {
  const status = await getAdminStatus();

  if (!status.configured) {
    return (
      <EmptyState
        title="Credits unavailable"
        description="Supabase is not configured."
      />
    );
  }

  if (!status.isAdmin) {
    return (
      <EmptyState
        title="Admin required"
        description="You need admin access to manage credits."
      />
    );
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("credit_transactions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
          Phase 4
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
          Credit Ledger
        </h1>
      </div>
      <AdminCreditAdjustForm />
      <CreditTransactionList
        transactions={(data ?? []) as CreditTransaction[]}
        labels={{
          title: "Recent credit transactions",
          empty: "No credit transactions yet.",
        }}
      />
    </div>
  );
}
