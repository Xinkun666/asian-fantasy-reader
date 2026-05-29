import type {
  ProjectCharacter,
  ProjectGlossaryTerm,
  ReaderChapter,
} from "@/lib/reader/types";
import { ChapterRecap } from "./ChapterRecap";
import { CharacterPanel } from "./CharacterPanel";
import { GlossaryPanel } from "./GlossaryPanel";

interface AIAssistantPanelProps {
  chapter: ReaderChapter | null;
  glossaryTerms: ProjectGlossaryTerm[];
  characters: ProjectCharacter[];
  labels: {
    title: string;
    recap: string;
    recapEmpty: string;
    glossary: string;
    glossaryEmpty: string;
    characters: string;
    charactersEmpty: string;
  };
}

export function AIAssistantPanel({
  chapter,
  glossaryTerms,
  characters,
  labels,
}: AIAssistantPanelProps) {
  return (
    <aside className="space-y-4 xl:sticky xl:top-20 xl:max-h-[calc(100vh-7rem)] xl:overflow-auto">
      <div className="rounded-3xl bg-neutral-950 p-5 text-white shadow-sm dark:bg-white dark:text-neutral-950">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-200 dark:text-amber-700">
          {labels.title}
        </p>
      </div>
      <ChapterRecap
        recap={chapter?.chapter_recap ?? null}
        title={labels.recap}
        empty={labels.recapEmpty}
      />
      <GlossaryPanel
        terms={glossaryTerms}
        title={labels.glossary}
        empty={labels.glossaryEmpty}
      />
      <CharacterPanel
        characters={characters}
        title={labels.characters}
        empty={labels.charactersEmpty}
      />
    </aside>
  );
}
