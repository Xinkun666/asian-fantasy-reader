import type { Book } from "@/lib/books/types";

interface BookSynopsisProps {
  book: Book;
  locale: string;
}

export function BookSynopsis({ book, locale }: BookSynopsisProps) {
  return (
    <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
        Synopsis
      </p>
      <h2 className="mt-2 text-2xl font-bold text-neutral-950 dark:text-white">
        {locale === "zh" ? "故事简介" : "What it is about"}
      </h2>
      <p className="mt-4 text-base leading-8 text-neutral-700 dark:text-neutral-300">
        {locale === "zh" ? book.synopsis_zh : book.synopsis_en}
      </p>
    </section>
  );
}
