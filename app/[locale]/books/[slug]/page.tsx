import type { Metadata } from "next";
import { BookOpen, UsersRound } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { getBookBySlug, getSimilarBooks } from "@/lib/books/data";
import { listApprovedCreations } from "@/lib/creations/data";
import { BookDetailHeader } from "@/components/books/BookDetailHeader";
import { BookMetadata } from "@/components/books/BookMetadata";
import { BookSynopsis } from "@/components/books/BookSynopsis";
import { ReaderCTA } from "@/components/books/ReaderCTA";
import { SimilarBooks } from "@/components/books/SimilarBooks";
import { PlaceholderCard } from "@/components/ui/PlaceholderCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { CreationGrid } from "@/components/creations/CreationGrid";

interface BookDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: BookDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const book = await getBookBySlug(slug);

  if (!book) {
    return {
      title: "Book not found - Chinese Fantasy Reader",
    };
  }

  return {
    title: `${book.title_en} - Chinese Fantasy Reader`,
    description: book.synopsis_en,
    openGraph: {
      title: `${book.title_en} - Chinese Fantasy Reader`,
      description: book.synopsis_en,
      type: "book",
      images: book.cover_url ? [book.cover_url] : undefined,
    },
  };
}

export default async function BookDetailPage({ params }: BookDetailPageProps) {
  const { locale, slug } = await params;
  const t = await getTranslations("books");
  const book = await getBookBySlug(slug);

  if (!book) notFound();

  const similar = await getSimilarBooks(book, 4);
  const creations = await listApprovedCreations({ bookId: book.id, limit: 3 });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Book",
          name: book.title_en,
          alternateName: book.title_zh,
          author: {
            "@type": "Person",
            name: book.author_name,
          },
          inLanguage: book.language,
          countryOfOrigin: book.original_country,
          genre: book.genres,
          url: book.source_url ?? undefined,
          description: book.synopsis_en,
        }}
      />
      <BookDetailHeader book={book} />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <BookSynopsis book={book} locale={locale} />
          <div className="grid gap-5 md:grid-cols-2">
            <PlaceholderCard
              icon={<BookOpen className="h-5 w-5" />}
              title={t("glossaryTitle")}
              description={t("glossaryText")}
            />
            <PlaceholderCard
              icon={<UsersRound className="h-5 w-5" />}
              title={t("charactersTitle")}
              description={t("charactersText")}
            />
          </div>
          <ReaderCTA
            title={t("readerTitle")}
            description={t("readerDescription")}
            cta={t("readerCta")}
          />
          <section>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black text-neutral-950 dark:text-white">
                  Related fan creations
                </h2>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                  Approved community works connected to this book.
                </p>
              </div>
            </div>
            <CreationGrid creations={creations} />
          </section>
          <SimilarBooks books={similar} title={t("similarTitle")} />
        </div>
        <BookMetadata book={book} />
      </div>
    </div>
  );
}
