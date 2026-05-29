export const READER_UPLOAD_BUCKET = "reader_uploads";
export const MAX_READER_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_TXT_FILE_BYTES = MAX_READER_FILE_BYTES;
export const MAX_TXT_CHARACTERS = 500_000;
export const MAX_TRANSLATION_CHAPTERS = 10;
export const GLOSSARY_SCAN_CHAPTERS = 5;
export const CHARACTER_SCAN_CHAPTERS = 10;
export const TRANSLATION_TIMEOUT_MS = 60_000;
export const TRANSLATION_RETRY_DELAYS_MS = [2_000, 4_000];

export const supportedReaderFileTypes = ["txt", "epub"] as const;

export const readerProjectStatuses = [
  "uploaded",
  "parsing",
  "parsed",
  "translating",
  "ready",
  "failed",
] as const;

export const translationStatuses = [
  "pending",
  "translating",
  "translated",
  "failed",
] as const;

export const aiJobStatuses = [
  "queued",
  "processing",
  "completed",
  "failed",
] as const;
