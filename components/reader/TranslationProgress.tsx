import type { ReaderChapter, ReaderProject } from "@/lib/reader/types";

interface TranslationProgressProps {
  project: ReaderProject;
  chapters: ReaderChapter[];
  labels: {
    title: string;
    chars: string;
    chapters: string;
    nextBatch: string;
    allDone: string;
  };
}

export function TranslationProgress({
  project,
  chapters,
  labels,
}: TranslationProgressProps) {
  const translatedChapters = chapters.filter(
    (chapter) => chapter.translation_status === "translated"
  ).length;
  const totalChapters = chapters.length;
  const nextPending = chapters.find(
    (chapter) => chapter.translation_status !== "translated"
  );
  const totalChars = project.total_chars || project.char_count || 0;
  const translatedChars = project.translated_chars || 0;
  const progress = totalChars
    ? Math.min(Math.round((translatedChars / totalChars) * 1000) / 10, 100)
    : 0;

  return (
    <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h2 className="text-2xl font-bold text-neutral-950 dark:text-white">
            {labels.title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
            {translatedChapters}/{totalChapters} {labels.chapters} ·{" "}
            {translatedChars.toLocaleString()}/{totalChars.toLocaleString()}{" "}
            {labels.chars}
          </p>
        </div>
        <span className="rounded-full bg-neutral-100 px-3 py-1 text-sm font-semibold capitalize text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
          {project.status}
        </span>
      </div>
      <div className="mt-5 h-3 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
        {nextPending
          ? `${labels.nextBatch}: ${nextPending.chapter_number}. ${nextPending.title}`
          : labels.allDone}
      </p>
    </section>
  );
}
