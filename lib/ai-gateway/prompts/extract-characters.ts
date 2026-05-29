import type { AIChatMessage } from "@/lib/ai-gateway/types";
import type { ProjectCharacterInput } from "@/lib/reader/types";

export function buildCharacterExtractionMessages({
  chapterTitle,
  originalText,
  translatedText,
}: {
  chapterTitle: string;
  originalText: string;
  translatedText?: string | null;
}): AIChatMessage[] {
  return [
    {
      role: "system",
      content: `Extract recurring character records from Chinese fantasy chapters.
Return strict JSON only. Do not wrap in markdown.
Schema: {"characters":[{"name_zh":"中文名","name_en":"English name","aliases":["alias"],"role":"short role","description":"one sentence","confidence":0.8}]}
Only include named characters or clearly important beings. Avoid locations, sects, artifacts, and generic titles unless they identify a person.
Limit to 12 characters.`,
    },
    {
      role: "user",
      content: `Chapter title: ${chapterTitle}

Chinese source:
${originalText.slice(0, 16_000)}

English translation if available:
${(translatedText ?? "").slice(0, 10_000)}`,
    },
  ];
}

export function parseCharacterResponse(
  content: string
): ProjectCharacterInput[] {
  const cleaned = content
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();
  const parsed = JSON.parse(cleaned) as { characters?: unknown } | unknown[];
  const rawCharacters = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed.characters)
      ? parsed.characters
      : [];

  return rawCharacters
    .map((item) => normalizeCharacter(item))
    .filter((item): item is ProjectCharacterInput => Boolean(item));
}

function normalizeCharacter(item: unknown): ProjectCharacterInput | null {
  if (!item || typeof item !== "object") return null;

  const record = item as Record<string, unknown>;
  const nameZh = String(record.name_zh ?? record.zh ?? "").trim();
  const nameEn = String(record.name_en ?? record.en ?? nameZh).trim();
  const role = String(record.role ?? "").trim();
  const description = String(record.description ?? record.note ?? "").trim();
  const aliases = Array.isArray(record.aliases)
    ? record.aliases.map((alias) => String(alias).trim()).filter(Boolean)
    : [];
  const confidence = Number(record.confidence ?? 0.7);

  if (!nameZh || !description) return null;

  return {
    name_zh: nameZh,
    name_en: nameEn || nameZh,
    aliases,
    role,
    description,
    confidence: Number.isFinite(confidence)
      ? Math.min(Math.max(confidence, 0), 1)
      : 0.7,
  };
}
