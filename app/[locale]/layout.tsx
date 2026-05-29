import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/routing";
import { ErrorBoundary } from "@/components/providers/ErrorBoundary";
import { HtmlLangSync } from "@/components/providers/HtmlLangSync";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CookieConsent } from "@/components/ui/CookieConsent";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
      <HtmlLangSync />
      <ErrorBoundary>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CookieConsent />
      </ErrorBoundary>
    </NextIntlClientProvider>
  );
}
