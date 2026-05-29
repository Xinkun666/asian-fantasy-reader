import { BookOpen } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { AuthMenu } from "@/components/auth/AuthMenu";

export async function Header() {
  const common = await getTranslations("common");
  const nav = await getTranslations("nav");

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:border-neutral-800 dark:bg-neutral-950/95">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold text-lg text-neutral-900 dark:text-white"
        >
          <BookOpen className="h-5 w-5" />
          <span className="hidden sm:inline">{common("siteName")}</span>
          <span className="sm:hidden">CFR</span>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link
            href="/books"
            className="text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
          >
            {nav("books")}
          </Link>
          <Link
            href="/reader"
            className="text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
          >
            {nav("reader")}
          </Link>
          <Link
            href="/creations"
            className="text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
          >
            {nav("creations")}
          </Link>
          <Link
            href="/pricing"
            className="text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
          >
            {nav("pricing")}
          </Link>
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-4">
          <LanguageSwitcher />
          <AuthMenu />
        </div>
      </div>
    </header>
  );
}
