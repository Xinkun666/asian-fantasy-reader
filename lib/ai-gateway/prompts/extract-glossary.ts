import type { AIChatMessage } from "@/lib/ai-gateway/types";
import type { GlossaryTermInput } from "@/lib/reader/types";

export function buildGlossaryExtractionMessages(
  excerpt: string
): AIChatMessage[] {
  return [
    {
      role: "system",
      content: `You extract reusable glossary terms for Chinese fantasy translation.
Return strict JSON only. Do not wrap it in markdown.
Schema: {"terms":[{"term_zh":"中文术语","term_en":"English rendering","explanation":"brief reader-facing explanation","confidence":0.8}]}
Focus on character names, cultivation realms, sects, artifacts, techniques, and culturally specific terms.
Limit the output to 30 high-value terms.`,
    },
    {
      role: "user",
      content: `Extract an initial glossary from this opening excerpt:\n\n${excerpt}`,
    },
  ];
}

export function parseGlossaryResponse(content: string): GlossaryTermInput[] {
  const cleaned = content
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();
  const parsed = JSON.parse(cleaned) as { terms?: unknown } | unknown[];
  const rawTerms = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed.terms)
      ? parsed.terms
      : [];

  return rawTerms
    .map((item) => normalizeTerm(item))
    .filter((item): item is GlossaryTermInput => Boolean(item));
}

function normalizeTerm(item: unknown): GlossaryTermInput | null {
  if (!item || typeof item !== "object") return null;

  const record = item as Record<string, unknown>;
  const termZh = String(record.term_zh ?? record.zh ?? "").trim();
  const termEn = String(record.term_en ?? record.en ?? "").trim();
  const explanation = String(record.explanation ?? record.note ?? "").trim();
  const confidence = Number(record.confidence ?? 0.7);

  if (!termZh || !termEn || !explanation) return null;

  return {
    term_zh: termZh,
    term_en: termEn,
    explanation,
    confidence: Number.isFinite(confidence)
      ? Math.min(Math.max(confidence, 0), 1)
      : 0.7,
  };
}
