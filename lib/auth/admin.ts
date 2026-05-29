import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import type { User } from "@/types";

export interface AdminStatus {
  configured: boolean;
  authenticated: boolean;
  isAdmin: boolean;
  userId?: string;
  profile?: User | null;
}

export async function getAdminStatus(): Promise<AdminStatus> {
  if (!hasSupabaseConfig()) {
    return {
      configured: false,
      authenticated: false,
      isAdmin: false,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      configured: true,
      authenticated: false,
      isAdmin: false,
    };
  }

  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const profile = data as User | null;

  return {
    configured: true,
    authenticated: true,
    isAdmin: profile?.role === "admin",
    userId: user.id,
    profile,
  };
}

export async function requireAdmin() {
  const status = await getAdminStatus();

  if (!status.configured) {
    return { ok: false as const, status, error: "Supabase is not configured." };
  }

  if (!status.authenticated) {
    return { ok: false as const, status, error: "Authentication required." };
  }

  if (!status.isAdmin) {
    return { ok: false as const, status, error: "Admin role required." };
  }

  return { ok: true as const, status };
}
