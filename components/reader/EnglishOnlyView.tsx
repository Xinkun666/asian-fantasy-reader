import type { ReaderChapter } from "@/lib/reader/types";
import { ReaderArticleHeader, UntranslatedNotice } from "./BilingualView";
import { splitReaderParagraphs } from "./paragraphs";

interface EnglishOnlyViewProps {
  chapter: ReaderChapter;
  labels: {
    chapter: string;
    untranslatedNotice: string;
  };
}

export function EnglishOnlyView({ chapter, labels }: EnglishOnlyViewProps) {
  const paragraphs = splitReaderParagraphs(chapter.translated_text ?? "");

  return (
    <article className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 sm:p-8">
      <ReaderArticleHeader chapter={chapter} chapterLabel={labels.chapter} />
      {chapter.translation_status !== "translated" && (
        <UntranslatedNotice
          chapter={chapter}
          label={labels.untranslatedNotice}
        />
      )}
      <div className="mt-8 space-y-7">
        {paragraphs.map((paragraph, index) => (
          <p
            key={`${chapter.id}-en-${index}`}
            className="text-lg leading-9 text-neutral-800 dark:text-neutral-200"
          >
            {paragraph}
          </p>
        ))}
      </div>
    </article>
  );
}
