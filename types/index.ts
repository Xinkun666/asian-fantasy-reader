export interface User {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  role: "user" | "premium" | "admin";
  locale: "en" | "zh";
  credit_balance: number;
  initial_credits_granted: boolean;
  daily_token_limit: number;
  cache_sharing_enabled: boolean;
  created_at: string;
  updated_at: string;
}
