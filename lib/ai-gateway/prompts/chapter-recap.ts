import type { AIChatMessage } from "@/lib/ai-gateway/types";

export function buildChapterRecapMessages({
  chapterTitle,
  translatedText,
}: {
  chapterTitle: string;
  translatedText: string;
}): AIChatMessage[] {
  return [
    {
      role: "system",
      content:
        "Write concise English chapter recaps for a fantasy novel reader. Return plain text only, 50-100 words, no bullets, no markdown.",
    },
    {
      role: "user",
      content: `Chapter title: ${chapterTitle}\n\nEnglish translation:\n${translatedText.slice(0, 22_000)}`,
    },
  ];
}

export function normalizeChapterRecap(content: string) {
  const words = content
    .replace(/^```(?:text)?/i, "")
    .replace(/```$/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);

  if (words.length <= 110) return words.join(" ");
  return `${words
    .slice(0, 110)
    .join(" ")
    .replace(/[,.!?;:]?$/, "")}...`;
}
