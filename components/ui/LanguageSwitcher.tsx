"use client";

import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link, usePathname } from "@/i18n/navigation";
import { Globe } from "lucide-react";

export function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const nextLocale = locale === "en" ? "zh" : "en";
  const query = searchParams.toString();
  const href = query ? `${pathname}?${query}` : pathname;

  return (
    <Link
      href={href}
      locale={nextLocale}
      className="inline-flex items-center gap-1.5 text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
      aria-label={`Switch to ${locale === "en" ? "Chinese" : "English"}`}
    >
      <Globe className="h-4 w-4" />
      <span className="hidden sm:inline">
        {locale === "en" ? "中文" : "English"}
      </span>
    </Link>
  );
}
