export type BookStatus = "ongoing" | "completed" | "hiatus";

export type BookSort = "popular" | "rating" | "newest" | "title" | "chapters";

export interface Book {
  id: string;
  slug: string;
  title_zh: string;
  title_en: string;
  author_name: string;
  source_platform: string | null;
  source_url: string | null;
  cover_url: string | null;
  status: BookStatus;
  word_count: number;
  chapter_count: number;
  language: string;
  original_country: string;
  synopsis_en: string;
  synopsis_zh: string;
  genres: string[];
  tags: string[];
  rating_avg: number;
  rating_count: number;
  view_count: number;
  created_at: string;
  updated_at: string;
}

export interface BookListFilters {
  q?: string;
  genre?: string;
  status?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export interface BookListResult {
  books: Book[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
  genres: string[];
}

export interface BookFormInput {
  slug: string;
  title_zh: string;
  title_en: string;
  author_name: string;
  source_platform?: string | null;
  source_url?: string | null;
  cover_url?: string | null;
  status: BookStatus;
  word_count: number;
  chapter_count: number;
  language: string;
  original_country: string;
  synopsis_en: string;
  synopsis_zh: string;
  genres: string[];
  tags: string[];
  rating_avg: number;
  rating_count: number;
  view_count: number;
}
