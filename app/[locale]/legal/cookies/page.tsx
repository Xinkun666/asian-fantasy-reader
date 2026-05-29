import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookie Policy - Chinese Fantasy Reader",
  description: "Cookie usage for Chinese Fantasy Reader.",
};

export default function CookiesPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
        Legal
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
        Cookie Policy
      </h1>
      <p className="mt-2 text-sm text-neutral-500">
        Last updated: May 29, 2026
      </p>
      <div className="mt-8 space-y-6 leading-7 text-neutral-600 dark:text-neutral-400">
        <p>
          Essential cookies keep you signed in, preserve Supabase auth sessions,
          and support language routing.
        </p>
        <p>
          The cookie consent banner stores a local browser preference named{" "}
          <code>cfr-cookie-consent</code>.
        </p>
        <p>
          Analytics, advertising, and cross-site tracking cookies are not
          enabled in this MVP.
        </p>
      </div>
    </main>
  );
}
