import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function LocaleNotFound() {
  const t = await getTranslations("common");

  return (
    <div className="flex min-h-[calc(100vh-14rem)] flex-col items-center justify-center gap-4 px-4">
      <h1 className="text-4xl font-bold text-neutral-900 dark:text-white">
        404
      </h1>
      <p className="text-lg text-neutral-500 dark:text-neutral-400">
        {t("notFound")}
      </p>
      <p className="text-sm text-neutral-400 dark:text-neutral-500">
        {t("notFoundDescription")}
      </p>
      <Link
        href="/"
        className="mt-4 rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
      >
        {t("goHome")}
      </Link>
    </div>
  );
}
