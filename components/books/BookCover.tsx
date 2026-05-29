/* eslint-disable @next/next/no-img-element */
import type { Book } from "@/lib/books/types";

interface BookCoverProps {
  book: Pick<Book, "title_en" | "title_zh" | "cover_url" | "genres">;
  size?: "card" | "detail";
}

export function BookCover({ book, size = "card" }: BookCoverProps) {
  const gradient = book.genres.includes("Wuxia")
    ? "from-emerald-950 via-teal-800 to-stone-800"
    : book.genres.includes("Sci-Fantasy")
      ? "from-slate-950 via-cyan-900 to-indigo-900"
      : book.genres.includes("Xianxia")
        ? "from-stone-950 via-amber-900 to-orange-800"
        : "from-neutral-950 via-red-950 to-amber-900";

  if (book.cover_url) {
    return (
      <img
        src={book.cover_url}
        alt={`${book.title_en} cover`}
        className={
          size === "detail"
            ? "h-full w-full rounded-3xl object-cover"
            : "h-full w-full rounded-2xl object-cover"
        }
      />
    );
  }

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br ${gradient} p-5 text-white ${size === "detail" ? "rounded-3xl" : "rounded-2xl"}`}
    >
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-xl" />
      <div className="absolute bottom-8 left-6 h-24 w-24 rounded-full bg-amber-300/20 blur-2xl" />
      <div className="relative">
        <p className="text-xs uppercase tracking-[0.35em] text-amber-100/80">
          Chinese Fantasy
        </p>
        <h3 className="mt-5 line-clamp-3 text-2xl font-bold leading-tight">
          {book.title_en}
        </h3>
      </div>
      <div className="relative">
        <p className="font-serif text-3xl font-semibold tracking-wide text-amber-100">
          {book.title_zh}
        </p>
      </div>
    </div>
  );
}
