import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { listBooks } from "@/lib/books/data";
import { BookFilterPanel } from "@/components/books/BookFilterPanel";
import { BookGrid } from "@/components/books/BookGrid";
import { Pagination } from "@/components/ui/Pagination";

export const metadata: Metadata = {
  title: "Books - Chinese Fantasy Reader",
  description:
    "Search Chinese xuanhuan, xianxia, cultivation web novels, classic wuxia, and sci-fantasy.",
};

interface BooksPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(
  searchParams: Record<string, string | string[] | undefined>,
  key: string
) {
  const value = searchParams[key];
  return Array.isArray(value) ? value[0] : value;
}

export default async function BooksPage({ searchParams }: BooksPageProps) {
  const params = await searchParams;
  const t = await getTranslations("books");
  const q = getParam(params, "q");
  const genre = getParam(params, "genre");
  const status = getParam(params, "status");
  const sort = getParam(params, "sort");
  const page = Number(getParam(params, "page") ?? 1);
  const result = await listBooks({ q, genre, status, sort, page });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
          Library
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-neutral-950 dark:text-white sm:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-neutral-600 dark:text-neutral-400">
          {t("subtitle")}
        </p>
      </div>

      <BookFilterPanel
        genres={result.genres}
        q={q}
        genre={genre}
        status={status}
        sort={sort}
        labels={{
          searchPlaceholder: t("searchPlaceholder"),
          allGenres: t("allGenres"),
          allStatuses: t("allStatuses"),
          sortLabel: t("sortLabel"),
          apply: t("apply"),
        }}
      />

      <div className="mt-6 flex items-center justify-between text-sm text-neutral-500 dark:text-neutral-400">
        <p>
          {result.total.toLocaleString()} {t("results")}
        </p>
        <p>
          Page {result.page} / {result.pageCount}
        </p>
      </div>

      <div className="mt-8">
        <BookGrid
          books={result.books}
          emptyTitle={t("emptyTitle")}
          emptyDescription={t("emptyDescription")}
        />
      </div>

      <div className="mt-10">
        <Pagination
          page={result.page}
          pageCount={result.pageCount}
          pathname="/books"
          searchParams={{ q, genre, status, sort }}
        />
      </div>
    </div>
  );
}
