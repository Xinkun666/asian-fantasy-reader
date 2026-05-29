import { createClient, createServiceClient } from "@/lib/supabase/server";
import { getCreditPackage } from "./packages";

export async function createMockCheckoutSession({
  userId,
  packageId,
}: {
  userId: string;
  packageId: string;
}) {
  const creditPackage = getCreditPackage(packageId);

  if (!creditPackage) {
    throw new Error("Unknown credit package.");
  }

  const supabase = await createServiceClient();
  const { data, error } = await supabase
    .from("mock_checkout_sessions")
    .insert({
      user_id: userId,
      package_id: creditPackage.id,
      amount_usd: creditPackage.amountUsd,
      credits: creditPackage.credits,
      metadata: {
        packageName: creditPackage.name,
        source: "mock_checkout",
      },
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to create checkout session.");
  }

  return data as MockCheckoutSession;
}

export async function getMockCheckoutSessionForCurrentUser(sessionId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("mock_checkout_sessions")
    .select("*")
    .eq("id", sessionId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as MockCheckoutSession | null;
}

export async function completeMockCheckoutSession({
  sessionId,
  userId,
}: {
  sessionId: string;
  userId: string;
}) {
  const supabase = await createServiceClient();
  const { data, error } = await supabase.rpc("complete_mock_checkout_session", {
    p_session_id: sessionId,
    p_user_id: userId,
  });

  if (error) throw new Error(error.message);
  return data as MockCheckoutSession;
}

export interface MockCheckoutSession {
  id: string;
  user_id: string;
  package_id: string;
  amount_usd: number;
  credits: number;
  status: "pending" | "completed" | "canceled" | "expired";
  credit_transaction_id: string | null;
  metadata: Record<string, unknown>;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}
