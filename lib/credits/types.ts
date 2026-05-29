export type CreditTransactionType =
  | "grant"
  | "admin_adjust"
  | "debit"
  | "refund"
  | "purchase";

export interface CreditTransaction {
  id: string;
  user_id: string;
  admin_user_id: string | null;
  ai_job_id: string | null;
  project_id: string | null;
  type: CreditTransactionType;
  amount: number;
  balance_after: number;
  description: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface TokenUsageLog {
  id: string;
  job_id: string | null;
  user_id: string;
  project_id: string | null;
  chapter_id: string | null;
  job_type: string;
  provider: string;
  model: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  cost_usd: number;
  credit_cost: number;
  retry_count: number;
  fallback_used: boolean;
  is_retry: boolean;
  cache_status: "hit" | "miss" | "bypass";
  error_message: string | null;
  created_at: string;
}
