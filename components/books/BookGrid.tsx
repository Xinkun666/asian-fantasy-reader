import type { Book } from "@/lib/books/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { BookCard } from "./BookCard";

interface BookGridProps {
  books: Book[];
  emptyTitle?: string;
  emptyDescription?: string;
}

export function BookGrid({
  books,
  emptyTitle = "No books found",
  emptyDescription = "Try adjusting the search or filters.",
}: BookGridProps) {
  if (books.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
