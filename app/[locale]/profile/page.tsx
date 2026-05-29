import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getCurrentProfile } from "@/lib/profile";
import { EmptyState } from "@/components/ui/EmptyState";

export default async function ProfilePage() {
  const t = await getTranslations("profile");
  const common = await getTranslations("common");
  const state = await getCurrentProfile();

  if (!state.configured) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <EmptyState title={t("title")} description={t("notConfigured")} />
      </div>
    );
  }

  if (!state.authenticated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <EmptyState
          title={t("title")}
          description={t("loginRequired")}
          action={
            <Link
              href="/login"
              className="inline-flex rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white dark:bg-white dark:text-neutral-950"
            >
              {common("login")}
            </Link>
          }
        />
      </div>
    );
  }

  const profile = state.profile;
  const email = profile?.email ?? state.user?.email ?? "Unknown";

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="rounded-[2rem] border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
          Account
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
          {t("title")}
        </h1>
        <p className="mt-3 text-neutral-600 dark:text-neutral-400">
          {t("subtitle")}
        </p>
        <div className="mt-5">
          <Link
            href="/profile/credits"
            className="inline-flex rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white dark:bg-white dark:text-neutral-950"
          >
            {t("creditsLink")}
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <ProfileField label="Email" value={email} />
          <ProfileField
            label="Display name"
            value={profile?.display_name ?? email.split("@")[0]}
          />
          <ProfileField label={t("role")} value={profile?.role ?? "user"} />
          <ProfileField label={t("locale")} value={profile?.locale ?? "en"} />
          <ProfileField
            label={t("joined")}
            value={
              profile?.created_at
                ? new Date(profile.created_at).toLocaleDateString()
                : "-"
            }
          />
        </div>
      </div>
    </div>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-neutral-100 bg-neutral-50 p-4 dark:border-neutral-900 dark:bg-neutral-900/50">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
        {label}
      </p>
      <p className="mt-2 text-base font-medium text-neutral-950 dark:text-white">
        {value}
      </p>
    </div>
  );
}
