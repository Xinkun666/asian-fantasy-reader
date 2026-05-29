import {
  MAX_READER_FILE_BYTES,
  MAX_TXT_CHARACTERS,
} from "@/lib/reader/constants";
import { estimateTokens } from "@/lib/reader/token-estimator";
import type {
  ParseResult,
  ParsedChapter,
  ReaderFileType,
} from "@/lib/reader/types";

export interface TxtValidationResult {
  ok: boolean;
  error?: string;
}

interface HeadingMatch {
  lineIndex: number;
  title: string;
}

const chineseChapterPattern =
  /^\s*(?:正文\s*)?(第\s*[\d零〇一二三四五六七八九十百千万两]+\s*[章节卷回部集篇].{0,80})\s*$/;
const englishChapterPattern =
  /^\s*((?:chapter|chap\.?|section|part)\s+[\divxlcdm]+[\s:：.\-、].{0,90})\s*$/i;
const numericChapterPattern =
  /^\s*((?:\d{1,4}|[IVXLCDM]{1,8})[.、\-\s]+\S.{0,80})\s*$/i;
const bracketChapterPattern = /^\s*([【\[][^】\]]{1,90}[】\]])\s*$/;

export function detectReaderFileType(fileName: string): ReaderFileType | null {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".txt")) return "txt";
  if (lower.endsWith(".epub")) return "epub";
  return null;
}

export function validateReaderFileMetadata(fileName: string, fileSize: number) {
  const fileType = detectReaderFileType(fileName);

  if (!fileType) {
    return { ok: false, error: "Only .txt and .epub files are supported." };
  }

  if (fileSize > MAX_READER_FILE_BYTES) {
    return { ok: false, error: "Reader files must be 20MB or smaller." };
  }

  return { ok: true, fileType };
}

export function validateTxtFileMetadata(fileName: string, fileSize: number) {
  const metadata = validateReaderFileMetadata(fileName, fileSize);

  if (!metadata.ok) return metadata;
  if (metadata.fileType !== "txt") {
    return { ok: false, error: "Only .txt files are supported." };
  }

  return { ok: true };
}

export function validateTxtContent(text: string): TxtValidationResult {
  const normalized = normalizeTxt(text);

  if (!normalized.trim()) {
    return { ok: false, error: "TXT file is empty." };
  }

  if (normalized.length > MAX_TXT_CHARACTERS) {
    return {
      ok: false,
      error: "TXT file must contain 500,000 characters or fewer.",
    };
  }

  return { ok: true };
}

export function normalizeTxt(text: string) {
  return text
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .trim();
}

export function parseTxtChapters(text: string): ParseResult {
  const normalized = normalizeTxt(text);
  const lines = normalized.split("\n");
  const headings = findHeadings(lines);
  const warnings: string[] = [];

  if (headings.length === 0) {
    warnings.push(
      "No chapter headings were recognized. The file was kept as a single chapter."
    );
    return {
      chapters: [buildParsedChapter(1, "Untitled Chapter", normalized)],
      charCount: normalized.length,
      recognizedHeadings: 0,
      parserWarnings: warnings,
    };
  }

  const chapters: ParsedChapter[] = [];
  const firstHeading = headings[0];
  const preface = lines.slice(0, firstHeading.lineIndex).join("\n").trim();

  if (preface.length > 200) {
    chapters.push(buildParsedChapter(chapters.length + 1, "Prologue", preface));
  }

  headings.forEach((heading, index) => {
    const nextHeading = headings[index + 1];
    const bodyStart = heading.lineIndex + 1;
    const bodyEnd = nextHeading ? nextHeading.lineIndex : lines.length;
    const body = lines.slice(bodyStart, bodyEnd).join("\n").trim();
    const chapterText = body || heading.title;

    chapters.push(
      buildParsedChapter(chapters.length + 1, heading.title, chapterText)
    );
  });

  if (chapters.some((chapter) => chapter.original_char_count < 80)) {
    warnings.push(
      "Some chapters are very short. Check whether decorative headings were interpreted as chapters."
    );
  }

  return {
    chapters,
    charCount: normalized.length,
    recognizedHeadings: headings.length,
    parserWarnings: warnings,
  };
}

export function buildParsedChapter(
  chapterNumber: number,
  title: string,
  originalText: string
): ParsedChapter {
  const normalizedText = originalText.trim();

  return {
    chapter_number: chapterNumber,
    title: title || `Chapter ${chapterNumber}`,
    original_text: normalizedText,
    original_char_count: normalizedText.length,
    estimated_tokens: estimateTokens(normalizedText),
  };
}

function findHeadings(lines: string[]): HeadingMatch[] {
  const candidates: HeadingMatch[] = [];

  lines.forEach((line, lineIndex) => {
    const trimmed = line.trim();

    if (!trimmed || trimmed.length > 120) return;

    const match =
      trimmed.match(chineseChapterPattern) ??
      trimmed.match(englishChapterPattern) ??
      trimmed.match(bracketChapterPattern) ??
      trimmed.match(numericChapterPattern);

    if (!match?.[1]) return;

    if (
      numericChapterPattern.test(trimmed) &&
      !looksLikeSafeNumericHeading(trimmed)
    ) {
      return;
    }

    candidates.push({ lineIndex, title: cleanTitle(match[1]) });
  });

  return dedupeNearbyHeadings(candidates);
}

function looksLikeSafeNumericHeading(line: string) {
  return (
    /^\s*\d{1,4}[.、\-\s]+/.test(line) &&
    /[章节卷回部集篇]|chapter|序|楔子|尾声|prologue|epilogue/i.test(line)
  );
}

function dedupeNearbyHeadings(headings: HeadingMatch[]) {
  const result: HeadingMatch[] = [];

  headings.forEach((heading) => {
    const previous = result[result.length - 1];

    if (previous && heading.lineIndex - previous.lineIndex <= 2) {
      return;
    }

    result.push(heading);
  });

  return result;
}

function cleanTitle(title: string) {
  return title
    .replace(/\s+/g, " ")
    .replace(/[【】\[\]]/g, "")
    .trim();
}
