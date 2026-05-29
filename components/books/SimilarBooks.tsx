import type { Book } from "@/lib/books/types";
import { BookGrid } from "./BookGrid";

interface SimilarBooksProps {
  books: Book[];
  title: string;
}

export function SimilarBooks({ books, title }: SimilarBooksProps) {
  if (books.length === 0) return null;

  return (
    <section>
      <h2 className="mb-5 text-2xl font-bold text-neutral-950 dark:text-white">
        {title}
      </h2>
      <BookGrid books={books} />
    </section>
  );
}
