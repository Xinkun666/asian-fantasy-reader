import type { ProjectGlossaryTerm, ReaderChapter } from "@/lib/reader/types";
import { ReaderArticleHeader, UntranslatedNotice } from "./BilingualView";
import { GlossaryText } from "./GlossaryText";
import { splitReaderParagraphs } from "./paragraphs";

interface ParagraphComparisonViewProps {
  chapter: ReaderChapter;
  glossaryTerms: ProjectGlossaryTerm[];
  labels: {
    chapter: string;
    untranslatedNotice: string;
  };
}

export function ParagraphComparisonView({
  chapter,
  glossaryTerms,
  labels,
}: ParagraphComparisonViewProps) {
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
      <div className="mt-8 space-y-6">
        {Array.from({ length: max || sourceParagraphs.length }).map(
          (_, index) => (
            <section
              key={`${chapter.id}-compare-${index}`}
              className="rounded-3xl border border-neutral-200 p-5 dark:border-neutral-800"
            >
              {sourceParagraphs[index] && (
                <p className="font-serif text-lg leading-9 text-neutral-950 dark:text-neutral-100">
                  <GlossaryText
                    text={sourceParagraphs[index]}
                    glossaryTerms={glossaryTerms}
                  />
                </p>
              )}
              {translationParagraphs[index] && (
                <p className="mt-4 rounded-2xl bg-neutral-50 p-4 text-base leading-8 text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
                  {translationParagraphs[index]}
                </p>
              )}
            </section>
          )
        )}
      </div>
    </article>
  );
}
