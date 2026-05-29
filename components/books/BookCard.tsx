import { Sparkles, Star } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { formatCompactNumber, statusTone } from "@/lib/books/format";
import type { Book } from "@/lib/books/types";
import { BookCover } from "./BookCover";

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  return (
    <Link
      href={`/books/${book.slug}`}
      className="group block overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-neutral-900 hover:shadow-xl dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-white"
    >
      <div className="aspect-[3/4] p-3">
        <BookCover book={book} />
      </div>
      <div className="space-y-4 p-5 pt-2">
        <div>
          <div className="flex items-center justify-between gap-3">
            <span
              className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${statusTone(book.status)}`}
            >
              {book.status}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-300">
              <Star className="h-3.5 w-3.5 fill-current" />
              {book.rating_avg.toFixed(1)}
            </span>
          </div>
          <h3 className="mt-3 line-clamp-2 text-lg font-semibold text-neutral-950 group-hover:text-amber-800 dark:text-white dark:group-hover:text-amber-200">
            {book.title_en}
          </h3>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {book.title_zh} · {book.author_name}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {book.genres.slice(0, 2).map((genre) => (
            <span
              key={genre}
              className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-600 dark:bg-neutral-900 dark:text-neutral-300"
            >
              {genre}
            </span>
          ))}
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
            <Sparkles className="h-3 w-3" /> AI ready
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-neutral-100 pt-4 text-xs text-neutral-500 dark:border-neutral-900 dark:text-neutral-400">
          <span>{formatCompactNumber(book.word_count)} words</span>
          <span>{book.chapter_count.toLocaleString()} chapters</span>
        </div>
      </div>
    </Link>
  );
}
