import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import type { User } from "@/types";

export async function getCurrentProfile() {
  if (!hasSupabaseConfig()) {
    return {
      configured: false,
      authenticated: false,
      user: null,
      profile: null,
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
      user: null,
      profile: null,
    };
  }

  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return {
    configured: true,
    authenticated: true,
    user,
    profile: data as User | null,
  };
}
