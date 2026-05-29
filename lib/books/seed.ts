import seedBooks from "@/data/seed-books.json";
import type { Book } from "./types";

const now = "2026-05-28T00:00:00.000Z";

export const fallbackBooks: Book[] = seedBooks.map((book) => ({
  ...book,
  created_at: now,
  updated_at: now,
})) as Book[];
