import { Star } from "lucide-react";
import {
  formatCompactNumber,
  formatWordCount,
  statusTone,
} from "@/lib/books/format";
import type { Book } from "@/lib/books/types";
import { BookCover } from "./BookCover";

interface BookDetailHeaderProps {
  book: Book;
}

export function BookDetailHeader({ book }: BookDetailHeaderProps) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-neutral-200 bg-neutral-950 p-6 text-white shadow-2xl dark:border-neutral-800">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(245,158,11,0.25),transparent_30%),radial-gradient(circle_at_80%_0%,rgba(20,184,166,0.18),transparent_30%)]" />
      <div className="relative grid gap-8 lg:grid-cols-[280px_1fr]">
        <div className="aspect-[3/4] max-w-[280px]">
          <BookCover book={book} size="detail" />
        </div>
        <div className="flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusTone(book.status)}`}
            >
              {book.status}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs text-amber-100">
              <Star className="h-3.5 w-3.5 fill-current" />{" "}
              {book.rating_avg.toFixed(1)} ·{" "}
              {formatCompactNumber(book.rating_count)} ratings
            </span>
          </div>
          <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
            {book.title_en}
          </h1>
          <p className="mt-3 font-serif text-2xl text-amber-100">
            {book.title_zh}
          </p>
          <p className="mt-4 text-lg text-neutral-300">by {book.author_name}</p>
          <div className="mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            <Metric label="Words" value={formatWordCount(book.word_count)} />
            <Metric
              label="Chapters"
              value={book.chapter_count.toLocaleString()}
            />
            <Metric
              label="Views"
              value={formatCompactNumber(book.view_count)}
            />
            <Metric label="Origin" value={book.original_country} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
      <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">
        {label}
      </p>
      <p className="mt-2 text-lg font-semibold text-white">{value}</p>
    </div>
  );
}
