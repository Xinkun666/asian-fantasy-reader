import { getAuthStatus } from "@/lib/auth/user";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { getDefaultDailyTokenLimit, getInitialCredits } from "./config";
import type { CreditTransaction, CreditTransactionType } from "./types";

export async function ensureInitialCreditsForUser(userId: string) {
  const amount = getInitialCredits();
  if (amount <= 0) return null;

  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase.rpc("grant_initial_credits", {
      p_user_id: userId,
      p_amount: amount,
    });

    if (error && !/already/i.test(error.message)) {
      // Do not block login/profile rendering if the migration has not been applied yet.
      return null;
    }

    return data as CreditTransaction | null;
  } catch {
    // Do not block login/profile rendering if the migration has not been applied yet.
    return null;
  }
}

export async function getCreditAccountForCurrentUser() {
  const auth = await getAuthStatus();

  if (!auth.configured || !auth.user) {
    return {
      configured: auth.configured,
      authenticated: Boolean(auth.user),
      account: null,
    };
  }

  await ensureInitialCreditsForUser(auth.user.id);

  const supabase = await createClient();
  const { data } = await supabase
    .from("users")
    .select(
      "id,email,credit_balance,initial_credits_granted,daily_token_limit,cache_sharing_enabled"
    )
    .eq("id", auth.user.id)
    .maybeSingle();

  return {
    configured: true,
    authenticated: true,
    account: data
      ? {
          id: String(data.id),
          email: String(data.email),
          creditBalance: Number(data.credit_balance ?? 0),
          initialCreditsGranted: Boolean(data.initial_credits_granted),
          dailyTokenLimit: Number(
            data.daily_token_limit ?? getDefaultDailyTokenLimit()
          ),
          cacheSharingEnabled: Boolean(data.cache_sharing_enabled),
        }
      : null,
  };
}

export async function adjustCredits({
  userId,
  amount,
  type,
  description,
  aiJobId,
  projectId,
  adminUserId,
  metadata,
}: {
  userId: string;
  amount: number;
  type: CreditTransactionType;
  description: string;
  aiJobId?: string | null;
  projectId?: string | null;
  adminUserId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  const supabase = await createServiceClient();
  const { data, error } = await supabase.rpc("adjust_user_credits", {
    p_user_id: userId,
    p_amount: Math.round(amount),
    p_type: type,
    p_description: description,
    p_ai_job_id: aiJobId ?? null,
    p_project_id: projectId ?? null,
    p_admin_user_id: adminUserId ?? null,
    p_metadata: metadata ?? {},
  });

  if (error) {
    if (error.message.includes("INSUFFICIENT_CREDITS")) {
      throw new Error("INSUFFICIENT_CREDITS");
    }
    throw new Error(error.message);
  }

  return data as CreditTransaction;
}

export async function debitCredits(input: {
  userId: string;
  amount: number;
  description: string;
  aiJobId?: string | null;
  projectId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  if (input.amount <= 0) return null;
  return adjustCredits({
    ...input,
    amount: -Math.round(input.amount),
    type: "debit",
  });
}

export async function refundCredits(input: {
  userId: string;
  amount: number;
  description: string;
  aiJobId?: string | null;
  projectId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  if (input.amount <= 0) return null;
  return adjustCredits({
    ...input,
    amount: Math.round(input.amount),
    type: "refund",
  });
}

export async function adminAdjustCredits(input: {
  userId: string;
  amount: number;
  description: string;
  adminUserId: string;
  metadata?: Record<string, unknown>;
}) {
  return adjustCredits({
    ...input,
    amount: Math.round(input.amount),
    type: "admin_adjust",
  });
}
