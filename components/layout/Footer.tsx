import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function Footer() {
  const common = await getTranslations("common");
  const footer = await getTranslations("footer");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          &copy; {currentYear} {common("siteName")}. {footer("rights")}
        </p>
        <nav className="flex items-center gap-6 text-sm">
          <Link
            href="/legal/terms"
            className="text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
          >
            {footer("terms")}
          </Link>
          <Link
            href="/legal/privacy"
            className="text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
          >
            {footer("privacy")}
          </Link>
          <Link
            href="/legal/copyright"
            className="text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
          >
            {footer("copyright")}
          </Link>
          <Link
            href="/legal/cookies"
            className="text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
          >
            {footer("cookies")}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
