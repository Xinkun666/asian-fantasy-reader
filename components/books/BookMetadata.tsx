import { ExternalLink, Globe2, LibraryBig } from "lucide-react";
import type { Book } from "@/lib/books/types";

export function BookMetadata({ book }: { book: Book }) {
  return (
    <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <h2 className="text-lg font-semibold text-neutral-950 dark:text-white">
        Book details
      </h2>
      <dl className="mt-5 space-y-4 text-sm">
        <MetaRow
          label="Platform"
          value={book.source_platform || "Unknown"}
          icon={<LibraryBig className="h-4 w-4" />}
        />
        <MetaRow
          label="Language"
          value={book.language.toUpperCase()}
          icon={<Globe2 className="h-4 w-4" />}
        />
        <MetaRow label="Genres" value={book.genres.join(", ")} />
        <MetaRow label="Tags" value={book.tags.join(", ")} />
      </dl>
      {book.source_url && (
        <a
          href={book.source_url}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          Official source <ExternalLink className="h-4 w-4" />
        </a>
      )}
    </div>
  );
}

function MetaRow({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="grid gap-2 border-b border-neutral-100 pb-4 last:border-0 last:pb-0 dark:border-neutral-900">
      <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
        {icon}
        {label}
      </dt>
      <dd className="text-neutral-800 dark:text-neutral-200">{value}</dd>
    </div>
  );
}
