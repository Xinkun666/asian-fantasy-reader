import type { BookSort, BookStatus } from "./types";

export const BOOK_STATUSES: BookStatus[] = ["ongoing", "completed", "hiatus"];

export const BOOK_SORTS: BookSort[] = [
  "popular",
  "rating",
  "newest",
  "title",
  "chapters",
];

export const DEFAULT_BOOK_PAGE_SIZE = 12;
