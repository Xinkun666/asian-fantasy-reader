import type { AIChatMessage } from "@/lib/ai-gateway/types";

export interface GlossaryPromptTerm {
  term_zh: string;
  term_en: string;
  explanation: string;
  priorityLabel?: "LOCKED_USER" | "PROJECT" | "PLATFORM";
  is_locked?: boolean;
  source?: string;
}

interface BuildTranslationPromptInput {
  chapterTitle: string;
  chapterText: string;
  glossaryTerms: GlossaryPromptTerm[];
}

export function buildTranslationMessages({
  chapterTitle,
  chapterText,
  glossaryTerms,
}: BuildTranslationPromptInput): AIChatMessage[] {
  const glossary = glossaryTerms.length
    ? glossaryTerms
        .map((term) => {
          const label =
            term.priorityLabel ?? (term.is_locked ? "LOCKED_USER" : "PROJECT");
          return `- [${label}] ${term.term_zh} => ${term.term_en}: ${term.explanation}`;
        })
        .join("\n")
    : "No glossary terms are available yet. Preserve names consistently.";

  return [
    {
      role: "system",
      content: `You are a careful literary translator for Chinese fantasy webnovels.
Translate into natural, readable English while preserving chapter structure, paragraph breaks, tone, and cultural specificity.
Do not summarize. Do not add commentary.

Glossary priority rules:
1. LOCKED_USER terms are mandatory. Use the English rendering exactly.
2. PROJECT terms should be followed unless the sentence would become unreadable.
3. PLATFORM terms are defaults for common xianxia/wuxia vocabulary.
4. If no glossary term applies, choose a consistent literary rendering.

Glossary:
${glossary}`,
    },
    {
      role: "user",
      content: `Translate this chapter into English.

Chapter title: ${chapterTitle}

Chinese source:
${chapterText}`,
    },
  ];
}
