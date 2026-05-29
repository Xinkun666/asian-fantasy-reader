import fs from "node:fs/promises";

const books = JSON.parse(await fs.readFile("data/seed-books.json", "utf8"));

function sqlString(value) {
  if (value === null || value === undefined || value === "") return "NULL";
  return `'${String(value).replace(/'/g, "''")}'`;
}

function sqlNumber(value) {
  return Number.isFinite(Number(value)) ? String(value) : "0";
}

function sqlArray(values) {
  if (!Array.isArray(values) || values.length === 0) return "ARRAY[]::text[]";
  return `ARRAY[${values.map(sqlString).join(", ")}]::text[]`;
}

const rows = books.map(
  (book) =>
    `  (${[
      sqlString(book.id),
      sqlString(book.slug),
      sqlString(book.title_zh),
      sqlString(book.title_en),
      sqlString(book.author_name),
      sqlString(book.source_platform),
      sqlString(book.source_url),
      sqlString(book.cover_url),
      sqlString(book.status),
      sqlNumber(book.word_count),
      sqlNumber(book.chapter_count),
      sqlString(book.language),
      sqlString(book.original_country),
      sqlString(book.synopsis_en),
      sqlString(book.synopsis_zh),
      sqlArray(book.genres),
      sqlArray(book.tags),
      sqlNumber(book.rating_avg),
      sqlNumber(book.rating_count),
      sqlNumber(book.view_count),
    ].join(", ")})`
);

const sql = `-- Phase 1 seed data: 30 books for the discovery platform.\n-- Run after supabase/migrations/0001_books.sql.\n\nINSERT INTO public.books (\n  id,\n  slug,\n  title_zh,\n  title_en,\n  author_name,\n  source_platform,\n  source_url,\n  cover_url,\n  status,\n  word_count,\n  chapter_count,\n  language,\n  original_country,\n  synopsis_en,\n  synopsis_zh,\n  genres,\n  tags,\n  rating_avg,\n  rating_count,\n  view_count\n)\nVALUES\n${rows.join(",\n")}\nON CONFLICT (slug) DO UPDATE SET\n  title_zh = EXCLUDED.title_zh,\n  title_en = EXCLUDED.title_en,\n  author_name = EXCLUDED.author_name,\n  source_platform = EXCLUDED.source_platform,\n  source_url = EXCLUDED.source_url,\n  cover_url = EXCLUDED.cover_url,\n  status = EXCLUDED.status,\n  word_count = EXCLUDED.word_count,\n  chapter_count = EXCLUDED.chapter_count,\n  language = EXCLUDED.language,\n  original_country = EXCLUDED.original_country,\n  synopsis_en = EXCLUDED.synopsis_en,\n  synopsis_zh = EXCLUDED.synopsis_zh,\n  genres = EXCLUDED.genres,\n  tags = EXCLUDED.tags,\n  rating_avg = EXCLUDED.rating_avg,\n  rating_count = EXCLUDED.rating_count,\n  view_count = EXCLUDED.view_count,\n  updated_at = now();\n`;

await fs.writeFile("supabase/seed_books.sql", sql);
console.log(`Wrote ${books.length} seed books to supabase/seed_books.sql`);
