import { Heart, MessageCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { CreationWithMedia } from "@/lib/creations/types";
import { CreationMedia } from "./CreationMedia";

export function CreationCard({ creation }: { creation: CreationWithMedia }) {
  return (
    <article className="rounded-[2rem] border border-neutral-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-950">
      <Link href={`/creations/${creation.id}`}>
        <CreationMedia creation={creation} />
      </Link>
      <div className="mt-4">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-amber-800 dark:bg-amber-900/40 dark:text-amber-100">
            {creation.media_type}
          </span>
          {creation.books && (
            <Link
              href={`/books/${creation.books.slug}`}
              className="truncate text-xs font-semibold text-neutral-500 hover:text-neutral-950 dark:hover:text-white"
            >
              {creation.books.title_en}
            </Link>
          )}
        </div>
        <Link href={`/creations/${creation.id}`}>
          <h2 className="mt-3 line-clamp-2 text-xl font-black text-neutral-950 dark:text-white">
            {creation.title}
          </h2>
        </Link>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
          {creation.description || "Fan creation from the community."}
        </p>
        <div className="mt-4 flex gap-4 text-sm text-neutral-500">
          <span className="inline-flex items-center gap-1">
            <Heart className="h-4 w-4" /> {creation.like_count}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="h-4 w-4" /> {creation.comment_count}
          </span>
        </div>
      </div>
    </article>
  );
}
