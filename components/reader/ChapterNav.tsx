import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { ReaderChapter } from "@/lib/reader/types";
import { TranslationStatusBadge } from "./TranslationStatusBadge";

interface ChapterNavProps {
  projectId: string;
  chapters: ReaderChapter[];
  selectedChapterId?: string;
  title: string;
}

export function ChapterNav({
  projectId,
  chapters,
  selectedChapterId,
  title,
}: ChapterNavProps) {
  return (
    <aside className="rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 xl:sticky xl:top-20 xl:max-h-[calc(100vh-7rem)] xl:overflow-auto">
      <p className="px-2 text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
        {title}
      </p>
      <div className="mt-4 space-y-2">
        {chapters.map((chapter) => (
          <Link
            key={chapter.id}
            href={`/reader/${projectId}/read?chapter=${chapter.id}`}
            className={cn(
              "block rounded-2xl p-3 text-sm transition",
              chapter.id === selectedChapterId
                ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
                : "hover:bg-neutral-100 dark:hover:bg-neutral-900"
            )}
          >
            <p className="line-clamp-2 font-semibold">
              {chapter.chapter_number}. {chapter.title}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <TranslationStatusBadge status={chapter.translation_status} />
              {(chapter.reading_progress ?? 0) > 0 && (
                <span className="rounded-full border border-neutral-200 px-2.5 py-1 text-xs font-semibold text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                  {Math.round(chapter.reading_progress)}%
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </aside>
  );
}
