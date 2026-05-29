import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import { DEFAULT_BOOK_PAGE_SIZE, BOOK_SORTS, BOOK_STATUSES } from "./constants";
import { fallbackBooks } from "./seed";
import type {
  Book,
  BookFormInput,
  BookListFilters,
  BookListResult,
  BookSort,
  BookStatus,
} from "./types";

function normalizePage(page?: number) {
  return Number.isFinite(page) && page && page > 0 ? Math.floor(page) : 1;
}

function normalizePageSize(pageSize?: number) {
  if (!Number.isFinite(pageSize) || !pageSize) return DEFAULT_BOOK_PAGE_SIZE;
  return Math.min(Math.max(Math.floor(pageSize), 1), 100);
}

export function normalizeSort(sort?: string): BookSort {
  return BOOK_SORTS.includes(sort as BookSort) ? (sort as BookSort) : "popular";
}

export function normalizeStatus(status?: string): BookStatus | "all" {
  return BOOK_STATUSES.includes(status as BookStatus)
    ? (status as BookStatus)
    : "all";
}

export function normalizeBookInput(
  input: Partial<BookFormInput>
): BookFormInput {
  const genres = Array.isArray(input.genres) ? input.genres : [];
  const tags = Array.isArray(input.tags) ? input.tags : [];
  const status = normalizeStatus(input.status);

  return {
    slug: String(input.slug ?? "").trim(),
    title_zh: String(input.title_zh ?? "").trim(),
    title_en: String(input.title_en ?? "").trim(),
    author_name: String(input.author_name ?? "").trim(),
    source_platform: input.source_platform?.trim() || null,
    source_url: input.source_url?.trim() || null,
    cover_url: input.cover_url?.trim() || null,
    status: status === "all" ? "ongoing" : status,
    word_count: Number(input.word_count ?? 0),
    chapter_count: Number(input.chapter_count ?? 0),
    language: String(input.language ?? "zh").trim() || "zh",
    original_country: String(input.original_country ?? "CN").trim() || "CN",
    synopsis_en: String(input.synopsis_en ?? "").trim(),
    synopsis_zh: String(input.synopsis_zh ?? "").trim(),
    genres: genres.map((genre) => String(genre).trim()).filter(Boolean),
    tags: tags.map((tag) => String(tag).trim()).filter(Boolean),
    rating_avg: Number(input.rating_avg ?? 0),
    rating_count: Number(input.rating_count ?? 0),
    view_count: Number(input.view_count ?? 0),
  };
}

export function validateBookInput(input: BookFormInput) {
  const errors: string[] = [];

  if (!input.slug.match(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)) {
    errors.push("Slug must use lowercase letters, numbers, and hyphens only.");
  }
  if (!input.title_en) errors.push("English title is required.");
  if (!input.title_zh) errors.push("Chinese title is required.");
  if (!input.author_name) errors.push("Author is required.");
  if (!input.synopsis_en) errors.push("English synopsis is required.");
  if (!input.synopsis_zh) errors.push("Chinese synopsis is required.");
  if (input.word_count < 0) errors.push("Word count cannot be negative.");
  if (input.chapter_count < 0) errors.push("Chapter count cannot be negative.");
  if (input.rating_avg < 0 || input.rating_avg > 5) {
    errors.push("Rating must be between 0 and 5.");
  }

  return errors;
}

function compareBooks(sort: BookSort) {
  return (a: Book, b: Book) => {
    switch (sort) {
      case "rating":
        return b.rating_avg - a.rating_avg || b.rating_count - a.rating_count;
      case "newest":
        return Date.parse(b.created_at) - Date.parse(a.created_at);
      case "title":
        return a.title_en.localeCompare(b.title_en);
      case "chapters":
        return b.chapter_count - a.chapter_count;
      default:
        return b.view_count - a.view_count;
    }
  };
}

export function getAllFallbackGenres() {
  return Array.from(
    new Set(fallbackBooks.flatMap((book) => book.genres))
  ).sort();
}

function filterFallbackBooks(filters: BookListFilters): BookListResult {
  const page = normalizePage(filters.page);
  const pageSize = normalizePageSize(filters.pageSize);
  const sort = normalizeSort(filters.sort);
  const status = normalizeStatus(filters.status);
  const q = filters.q?.trim().toLowerCase();
  const genre = filters.genre?.trim();

  const filtered = fallbackBooks
    .filter((book) => {
      if (status !== "all" && book.status !== status) return false;
      if (genre && !book.genres.includes(genre)) return false;
      if (!q) return true;

      return [
        book.title_en,
        book.title_zh,
        book.author_name,
        ...book.genres,
        ...book.tags,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    })
    .sort(compareBooks(sort));

  const from = (page - 1) * pageSize;
  const books = filtered.slice(from, from + pageSize);

  return {
    books,
    total: filtered.length,
    page,
    pageSize,
    pageCount: Math.max(Math.ceil(filtered.length / pageSize), 1),
    genres: getAllFallbackGenres(),
  };
}

export async function listBooks(
  filters: BookListFilters = {}
): Promise<BookListResult> {
  if (!hasSupabaseConfig()) {
    return filterFallbackBooks(filters);
  }

  const page = normalizePage(filters.page);
  const pageSize = normalizePageSize(filters.pageSize);
  const sort = normalizeSort(filters.sort);
  const status = normalizeStatus(filters.status);
  const q = filters.q?.trim();
  const genre = filters.genre?.trim();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  try {
    const supabase = await createClient();
    let query = supabase.from("books").select("*", { count: "exact" });

    if (status !== "all") {
      query = query.eq("status", status);
    }
    if (genre) {
      query = query.contains("genres", [genre]);
    }
    if (q) {
      const escaped = q.replace(/[%_,]/g, "");
      query = query.or(
        `title_en.ilike.%${escaped}%,title_zh.ilike.%${escaped}%,author_name.ilike.%${escaped}%`
      );
    }

    switch (sort) {
      case "rating":
        query = query
          .order("rating_avg", { ascending: false })
          .order("rating_count", { ascending: false });
        break;
      case "newest":
        query = query.order("created_at", { ascending: false });
        break;
      case "title":
        query = query.order("title_en", { ascending: true });
        break;
      case "chapters":
        query = query.order("chapter_count", { ascending: false });
        break;
      default:
        query = query.order("view_count", { ascending: false });
        break;
    }

    const { data, error, count } = await query.range(from, to);

    if (error) throw error;

    return {
      books: (data ?? []) as Book[],
      total: count ?? 0,
      page,
      pageSize,
      pageCount: Math.max(Math.ceil((count ?? 0) / pageSize), 1),
      genres: await listGenres(),
    };
  } catch (error) {
    console.warn("Falling back to seed books:", error);
    return filterFallbackBooks(filters);
  }
}

export async function listGenres() {
  if (!hasSupabaseConfig()) return getAllFallbackGenres();

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("books").select("genres");
    if (error) throw error;
    return Array.from(
      new Set(
        ((data ?? []) as Pick<Book, "genres">[]).flatMap((book) => book.genres)
      )
    ).sort();
  } catch {
    return getAllFallbackGenres();
  }
}

export async function getBookBySlug(slug: string) {
  if (!hasSupabaseConfig()) {
    return fallbackBooks.find((book) => book.slug === slug) ?? null;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("books")
      .select("*")
      .eq("slug", slug)
      .single();
    if (error) throw error;
    return data as Book;
  } catch {
    return fallbackBooks.find((book) => book.slug === slug) ?? null;
  }
}

export async function getBookById(id: string) {
  if (!hasSupabaseConfig()) {
    return fallbackBooks.find((book) => book.id === id) ?? null;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("books")
      .select("*")
      .eq("id", id)
      .single();
    if (error) throw error;
    return data as Book;
  } catch {
    return fallbackBooks.find((book) => book.id === id) ?? null;
  }
}

export async function getSimilarBooks(book: Book, limit = 4) {
  const primaryGenre = book.genres[0];
  const result = await listBooks({
    genre: primaryGenre,
    pageSize: limit + 1,
    sort: "popular",
  });
  return result.books
    .filter((candidate) => candidate.id !== book.id)
    .slice(0, limit);
}
