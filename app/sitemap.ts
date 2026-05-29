import type { MetadataRoute } from "next";
import { listBooks } from "@/lib/books/data";

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    ""
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const locales = ["en", "zh"];
  const staticPaths = [
    "",
    "/books",
    "/pricing",
    "/creations",
    "/legal/terms",
    "/legal/privacy",
    "/legal/copyright",
    "/legal/cookies",
  ];
  const { books } = await listBooks({ pageSize: 100, sort: "popular" });

  return [
    ...locales.flatMap((locale) =>
      staticPaths.map((path) => ({
        url: `${base}/${locale}${path}`,
        lastModified: new Date(),
      }))
    ),
    ...locales.flatMap((locale) =>
      books.map((book) => ({
        url: `${base}/${locale}/books/${book.slug}`,
        lastModified: new Date(book.updated_at),
      }))
    ),
  ];
}
