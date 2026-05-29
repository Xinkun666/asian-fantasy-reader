import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LogoutButton } from "./LogoutButton";

export async function AuthMenu() {
  const t = await getTranslations("common");

  if (!hasSupabaseConfig()) {
    return <SignedOutMenu loginLabel={t("login")} signupLabel={t("signup")} />;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <SignedOutMenu loginLabel={t("login")} signupLabel={t("signup")} />;
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/profile"
        className="text-sm font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
      >
        {user.user_metadata?.display_name ||
          user.email?.split("@")[0] ||
          t("profile")}
      </Link>
      <LogoutButton />
    </div>
  );
}

function SignedOutMenu({
  loginLabel,
  signupLabel,
}: {
  loginLabel: string;
  signupLabel: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <Link
        href="/login"
        className="text-sm font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
      >
        {loginLabel}
      </Link>
      <Link
        href="/signup"
        className="inline-flex h-8 items-center justify-center rounded-md bg-neutral-900 px-4 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 transition-colors"
      >
        {signupLabel}
      </Link>
    </div>
  );
}
