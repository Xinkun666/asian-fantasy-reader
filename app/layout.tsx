import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { getLocale } from "next-intl/server";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Chinese Fantasy Reader - Xuanhuan, Xianxia, Wuxia With AI",
  description:
    "Discover Chinese xuanhuan, xianxia, web novels, and classic wuxia. Upload legally owned Chinese novels and read them with AI-powered bilingual assistance.",
  openGraph: {
    title: "Chinese Fantasy Reader",
    description:
      "AI-powered bilingual reading for Chinese xuanhuan, xianxia, web novels, and classic wuxia.",
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const locale = await getLocale();

  return (
    <html lang={locale} className="h-full">
      <body
        className={`${inter.className} flex min-h-full flex-col bg-white text-neutral-900 antialiased dark:bg-neutral-950 dark:text-white`}
      >
        {children}
      </body>
    </html>
  );
}
