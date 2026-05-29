import type { ProjectGlossaryTerm, ReaderChapter } from "@/lib/reader/types";
import { ReaderArticleHeader } from "./BilingualView";
import { GlossaryText } from "./GlossaryText";
import { splitReaderParagraphs } from "./paragraphs";

interface ChineseOnlyViewProps {
  chapter: ReaderChapter;
  glossaryTerms: ProjectGlossaryTerm[];
  labels: {
    chapter: string;
  };
}

export function ChineseOnlyView({
  chapter,
  glossaryTerms,
  labels,
}: ChineseOnlyViewProps) {
  const paragraphs = splitReaderParagraphs(chapter.original_text);

  return (
    <article className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 sm:p-8">
      <ReaderArticleHeader chapter={chapter} chapterLabel={labels.chapter} />
      <div className="mt-8 space-y-7">
        {paragraphs.map((paragraph, index) => (
          <p
            key={`${chapter.id}-zh-${index}`}
            className="font-serif text-xl leading-10 text-neutral-950 dark:text-neutral-100"
          >
            <GlossaryText text={paragraph} glossaryTerms={glossaryTerms} />
          </p>
        ))}
      </div>
    </article>
  );
}
