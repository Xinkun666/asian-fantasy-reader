import type { ReactNode } from "react";
import type { ProjectGlossaryTerm } from "@/lib/reader/types";
import { GlossaryTooltip } from "./GlossaryTooltip";

interface GlossaryTextProps {
  text: string;
  glossaryTerms: ProjectGlossaryTerm[];
}

export function GlossaryText({ text, glossaryTerms }: GlossaryTextProps) {
  const terms = glossaryTerms
    .filter((item) => item.term_zh && text.includes(item.term_zh))
    .sort((a, b) => b.term_zh.length - a.term_zh.length);

  if (terms.length === 0) return text;

  const nodes: ReactNode[] = [];
  let cursor = 0;
  let safety = 0;

  while (cursor < text.length && safety < 60) {
    safety += 1;
    const next = findNextTerm(text, terms, cursor);

    if (!next) break;

    if (next.index > cursor) {
      nodes.push(text.slice(cursor, next.index));
    }

    nodes.push(
      <GlossaryTooltip
        key={`${next.term.id}-${next.index}`}
        term={next.term.term_zh}
        translation={next.term.term_en}
        explanation={next.term.explanation}
      />
    );
    cursor = next.index + next.term.term_zh.length;
  }

  if (cursor < text.length) nodes.push(text.slice(cursor));

  return <>{nodes}</>;
}

function findNextTerm(
  text: string,
  terms: ProjectGlossaryTerm[],
  cursor: number
) {
  return terms.reduce<{
    term: ProjectGlossaryTerm;
    index: number;
  } | null>((best, term) => {
    const index = text.indexOf(term.term_zh, cursor);
    if (index === -1) return best;
    if (!best || index < best.index) return { term, index };
    return best;
  }, null);
}
