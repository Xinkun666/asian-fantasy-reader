import type { ProjectGlossaryTerm, ReaderChapter } from "@/lib/reader/types";
import { splitReaderParagraphs } from "./paragraphs";
import { GlossaryText } from "./GlossaryText";
import { TranslationStatusBadge } from "./TranslationStatusBadge";

interface BilingualViewProps {
  chapter: ReaderChapter;
  glossaryTerms: ProjectGlossaryTerm[];
  labels: {
    chapter: string;
    untranslatedNotice: string;
  };
}

export function BilingualView({
  chapter,
  glossaryTerms,
  labels,
}: BilingualViewProps) {
  const sourceParagraphs = splitReaderParagraphs(chapter.original_text);
  const translationParagraphs = splitReaderParagraphs(
    chapter.translated_text ?? ""
  );
  const max = Math.max(
    sourceParagraphs.length,
    translationParagraphs.length || 0
  );

  return (
    <article className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 sm:p-8">
      <ReaderArticleHeader chapter={chapter} chapterLabel={labels.chapter} />
      {chapter.translation_status !== "translated" && (
        <UntranslatedNotice
          chapter={chapter}
          label={labels.untranslatedNotice}
        />
      )}

      <div className="mt-8 space-y-5">
        {Array.from({ length: max || sourceParagraphs.length }).map(
          (_, index) => {
            const source = sourceParagraphs[index] ?? "";
            const translation = translationParagraphs[index] ?? "";

            return (
              <section
                key={`${chapter.id}-${index}`}
                className="grid gap-4 rounded-3xl border border-neutral-100 bg-neutral-50/60 p-4 dark:border-neutral-900 dark:bg-neutral-900/40 md:grid-cols-2"
              >
                <p className="font-serif text-lg leading-9 text-neutral-950 dark:text-neutral-100">
                  {source ? (
                    <GlossaryText text={source} glossaryTerms={glossaryTerms} />
                  ) : (
                    <span className="text-neutral-400">...</span>
                  )}
                </p>
                <p className="text-base leading-8 text-neutral-700 dark:text-neutral-300">
                  {translation || <span className="text-neutral-400">...</span>}
                </p>
              </section>
            );
          }
        )}
      </div>
    </article>
  );
}

export function ReaderArticleHeader({
  chapter,
  chapterLabel,
}: {
  chapter: ReaderChapter;
  chapterLabel: string;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-5 dark:border-neutral-800 sm:flex-row sm:items-start">
      <div>
        <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">
          {chapterLabel}
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-neutral-950 dark:text-white">
          {chapter.title}
        </h1>
      </div>
      <TranslationStatusBadge status={chapter.translation_status} />
    </div>
  );
}

export function UntranslatedNotice({
  chapter,
  label,
}: {
  chapter: ReaderChapter;
  label: string;
}) {
  return (
    <div className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
      {label}
      {chapter.translation_error && (
        <p className="mt-2 text-red-700 dark:text-red-300">
          {chapter.translation_error}
        </p>
      )}
    </div>
  );
}
