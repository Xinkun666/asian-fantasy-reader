import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";

export async function getAuthStatus() {
  if (!hasSupabaseConfig()) {
    return {
      configured: false,
      authenticated: false,
      user: null,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return {
    configured: true,
    authenticated: Boolean(user),
    user,
  };
}

export async function requireUser() {
  const status = await getAuthStatus();

  if (!status.configured) {
    return { ok: false as const, status, error: "Supabase is not configured." };
  }

  if (!status.user) {
    return { ok: false as const, status, error: "Authentication required." };
  }

  return { ok: true as const, status, user: status.user };
}
