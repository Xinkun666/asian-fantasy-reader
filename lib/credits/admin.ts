import { createClient } from "@/lib/supabase/server";
import type { TokenUsageLog } from "./types";

export async function getCostDashboardData() {
  const supabase = await createClient();
  const sinceMonth = new Date();
  sinceMonth.setDate(1);
  sinceMonth.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [{ data: logs }, { data: transactions }, { data: cacheRows }] =
    await Promise.all([
      supabase
        .from("token_usage_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      supabase
        .from("credit_transactions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase.from("translation_cache").select("id,hit_count"),
    ]);

  const usageLogs = (logs ?? []) as TokenUsageLog[];

  return {
    logs: usageLogs,
    transactions: transactions ?? [],
    cacheStats: {
      entries: cacheRows?.length ?? 0,
      hits: (cacheRows ?? []).reduce(
        (total, row) => total + Number(row.hit_count ?? 0),
        0
      ),
    },
    summary: summarizeCosts(usageLogs, today, sinceMonth),
    byDate: groupByDate(usageLogs),
    byUser: groupByKey(usageLogs, "user_id"),
    byProject: groupByKey(usageLogs, "project_id"),
    byJobType: groupByKey(usageLogs, "job_type"),
    byProvider: groupByKey(usageLogs, "provider"),
  };
}

function summarizeCosts(logs: TokenUsageLog[], today: Date, monthStart: Date) {
  return {
    todayCostUsd: sumCost(
      logs.filter((log) => new Date(log.created_at) >= today)
    ),
    monthCostUsd: sumCost(
      logs.filter((log) => new Date(log.created_at) >= monthStart)
    ),
    totalCostUsd: sumCost(logs),
    totalTokens: logs.reduce(
      (total, log) => total + Number(log.total_tokens ?? 0),
      0
    ),
    totalCredits: logs.reduce(
      (total, log) => total + Number(log.credit_cost ?? 0),
      0
    ),
  };
}

function groupByDate(logs: TokenUsageLog[]) {
  const groups = new Map<string, TokenUsageAggregate>();

  logs.forEach((log) => {
    const key = log.created_at.slice(0, 10);
    addToGroup(groups, key, log);
  });

  return [...groups.values()].sort((a, b) => a.key.localeCompare(b.key));
}

function groupByKey(logs: TokenUsageLog[], key: keyof TokenUsageLog) {
  const groups = new Map<string, TokenUsageAggregate>();

  logs.forEach((log) => addToGroup(groups, String(log[key] ?? "unknown"), log));

  return [...groups.values()]
    .sort((a, b) => b.costUsd - a.costUsd)
    .slice(0, 20);
}

interface TokenUsageAggregate {
  key: string;
  costUsd: number;
  tokens: number;
  credits: number;
  calls: number;
}

function addToGroup(
  groups: Map<string, TokenUsageAggregate>,
  key: string,
  log: TokenUsageLog
) {
  const current = groups.get(key) ?? {
    key,
    costUsd: 0,
    tokens: 0,
    credits: 0,
    calls: 0,
  };

  current.costUsd += Number(log.cost_usd ?? 0);
  current.tokens += Number(log.total_tokens ?? 0);
  current.credits += Number(log.credit_cost ?? 0);
  current.calls += 1;
  groups.set(key, current);
}

function sumCost(logs: TokenUsageLog[]) {
  return (
    Math.round(
      logs.reduce((total, log) => total + Number(log.cost_usd ?? 0), 0) *
        1_000_000
    ) / 1_000_000
  );
}
