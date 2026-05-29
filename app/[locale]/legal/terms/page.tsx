import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service - Chinese Fantasy Reader",
  description: "Terms for using Chinese Fantasy Reader.",
};

export default function TermsPage() {
  return (
    <LegalArticle
      title="Terms of Service"
      updated="May 29, 2026"
      sections={sections}
    />
  );
}

const sections = [
  [
    "MVP service",
    "Chinese Fantasy Reader is an MVP for discovering Chinese fiction and privately reading legally owned TXT/EPUB files with AI assistance.",
  ],
  [
    "User content",
    "You are responsible for only uploading files and creations you have the right to use. Reader uploads stay private to your account.",
  ],
  [
    "Credits",
    "Mock checkout credits are for testing and do not represent live payment. Credits may be adjusted by administrators during MVP testing.",
  ],
  [
    "Community",
    "Fan creations may be reviewed before publication. We may remove content that violates rights, safety rules, or community standards.",
  ],
  [
    "No legal advice",
    "Legal and policy pages are product templates for review before launch and do not replace formal legal advice.",
  ],
];

function LegalArticle({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: string[][];
}) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
        Legal
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
        {title}
      </h1>
      <p className="mt-2 text-sm text-neutral-500">Last updated: {updated}</p>
      <div className="mt-8 space-y-6">
        {sections.map(([heading, body]) => (
          <section
            key={heading}
            className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950"
          >
            <h2 className="text-xl font-bold text-neutral-950 dark:text-white">
              {heading}
            </h2>
            <p className="mt-3 leading-7 text-neutral-600 dark:text-neutral-400">
              {body}
            </p>
          </section>
        ))}
      </div>
    </main>
  );
}
