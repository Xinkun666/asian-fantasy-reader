import { createClient } from "@/lib/supabase/server";
import { getDefaultDailyTokenLimit } from "./config";

export interface DailyUsageSummary {
  usedTokens: number;
  dailyTokenLimit: number;
  usagePercent: number;
  alert: boolean;
  remainingTokens: number;
}

export async function getDailyTokenUsage(
  userId: string
): Promise<DailyUsageSummary> {
  const supabase = await createClient();
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const [{ data: profile }, { data: logs }] = await Promise.all([
    supabase
      .from("users")
      .select("daily_token_limit")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("token_usage_logs")
      .select("prompt_tokens,completion_tokens")
      .eq("user_id", userId)
      .gte("created_at", start.toISOString()),
  ]);

  const usedTokens = (logs ?? []).reduce(
    (total, log) =>
      total +
      Number(log.prompt_tokens ?? 0) +
      Number(log.completion_tokens ?? 0),
    0
  );
  const dailyTokenLimit = Number(
    profile?.daily_token_limit ?? getDefaultDailyTokenLimit()
  );
  const usagePercent = dailyTokenLimit
    ? Math.round((usedTokens / dailyTokenLimit) * 1000) / 10
    : 0;

  return {
    usedTokens,
    dailyTokenLimit,
    usagePercent,
    alert: usagePercent >= 80,
    remainingTokens: Math.max(dailyTokenLimit - usedTokens, 0),
  };
}

export async function assertDailyTokenBudget(
  userId: string,
  estimatedTokens: number
) {
  const summary = await getDailyTokenUsage(userId);

  if (
    summary.dailyTokenLimit > 0 &&
    summary.usedTokens + estimatedTokens > summary.dailyTokenLimit
  ) {
    throw new Error("DAILY_TOKEN_LIMIT_EXCEEDED");
  }

  return summary;
}
