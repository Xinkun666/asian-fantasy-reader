import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy - Chinese Fantasy Reader",
  description: "Privacy practices for Chinese Fantasy Reader.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
        Legal
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
        Privacy Policy
      </h1>
      <p className="mt-2 text-sm text-neutral-500">
        Last updated: May 29, 2026
      </p>
      <div className="mt-8 space-y-6 leading-7 text-neutral-600 dark:text-neutral-400">
        <p>
          We collect account data, Reader project metadata, credit transactions,
          AI usage logs, and community submissions needed to operate the
          service.
        </p>
        <p>
          Reader source files are private to the uploading account. Translation
          cache matching is hash based and does not index original text for
          public search.
        </p>
        <p>
          We use essential cookies for authentication, locale routing, and
          cookie consent. This MVP does not enable third-party advertising
          cookies.
        </p>
        <p>
          Administrators may review cost logs, reports, and community
          submissions for safety, abuse prevention, and support.
        </p>
      </div>
    </main>
  );
}
