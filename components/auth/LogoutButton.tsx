"use client";

import { useRouter } from "@/i18n/navigation";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";

export function LogoutButton() {
  const t = useTranslations("common");
  const router = useRouter();

  const handleLogout = async () => {
    if (!hasSupabaseConfig()) {
      return;
    }

    const supabase = createClient();
    await supabase.auth.signOut();
    router.refresh();
  };

  return (
    <button
      onClick={handleLogout}
      className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200 transition-colors"
      aria-label={t("logout")}
    >
      <LogOut className="h-4 w-4" />
    </button>
  );
}
