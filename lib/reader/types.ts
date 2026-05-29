import type {
  aiJobStatuses,
  readerProjectStatuses,
  supportedReaderFileTypes,
  translationStatuses,
} from "./constants";

export type ReaderProjectStatus = (typeof readerProjectStatuses)[number];
export type ReaderFileType = (typeof supportedReaderFileTypes)[number];
export type TranslationStatus = (typeof translationStatuses)[number];
export type AIJobStatus = (typeof aiJobStatuses)[number];
export type AIJobType =
  | "translate_chapter"
  | "extract_glossary"
  | "chapter_recap"
  | "extract_characters";
export type ReadingMode = "english" | "chinese" | "bilingual" | "comparison";

export interface ReaderProject {
  id: string;
  user_id: string;
  title: string;
  original_filename: string;
  storage_path: string | null;
  file_size: number;
  file_type: ReaderFileType;
  file_hash: string | null;
  glossary_version: number;
  char_count: number;
  total_chars: number;
  translated_chars: number;
  chapter_count: number;
  status: ReaderProjectStatus;
  parse_error: string | null;
  parse_started_at: string | null;
  parsed_at: string | null;
  last_read_chapter_id: string | null;
  last_read_position: number;
  last_read_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReaderChapter {
  id: string;
  project_id: string;
  user_id: string;
  chapter_number: number;
  title: string;
  original_text: string;
  original_char_count: number;
  estimated_tokens: number;
  chapter_hash: string | null;
  source_text_hash: string | null;
  translation_status: TranslationStatus;
  translated_text: string | null;
  translation_error: string | null;
  translated_at: string | null;
  chapter_recap: string | null;
  reading_progress: number;
  last_read_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectGlossaryTerm {
  id: string;
  project_id: string;
  user_id: string;
  term_zh: string;
  term_en: string;
  explanation: string;
  source: string;
  confidence: number;
  is_locked: boolean;
  source_priority: number;
  updated_by_user: boolean;
  created_at: string;
  updated_at: string;
}

export interface BookGlossaryTerm {
  id: string;
  term_zh: string;
  term_en: string;
  explanation: string;
  category: string;
  priority: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectCharacter {
  id: string;
  project_id: string;
  user_id: string;
  name_zh: string;
  name_en: string;
  aliases: string[];
  role: string;
  description: string;
  first_seen_chapter_id: string | null;
  confidence: number;
  source: string;
  created_at: string;
  updated_at: string;
}

export interface AIJobRecord {
  id: string;
  project_id: string | null;
  chapter_id: string | null;
  user_id: string;
  job_type: AIJobType;
  provider: string;
  model: string;
  status: AIJobStatus;
  prompt_tokens: number;
  completion_tokens: number;
  estimated_prompt_tokens: number;
  estimated_completion_tokens: number;
  duration_ms: number;
  retry_count: number;
  error_message: string | null;
  reserved_credit_cost: number;
  credit_cost: number;
  refunded_credit_cost: number;
  cost_usd: number;
  cache_status: "hit" | "miss" | "bypass";
  fallback_used: boolean;
  created_at: string;
  updated_at: string;
}

export interface ParsedChapter {
  chapter_number: number;
  title: string;
  original_text: string;
  original_char_count: number;
  estimated_tokens: number;
}

export interface ParseResult {
  chapters: ParsedChapter[];
  charCount: number;
  recognizedHeadings: number;
  parserWarnings: string[];
}

export interface ReaderProjectDetails {
  project: ReaderProject;
  chapters: ReaderChapter[];
  glossaryTerms: ProjectGlossaryTerm[];
  characters: ProjectCharacter[];
  metrics: ReaderMetrics;
}

export interface ReaderMetrics {
  parsedProjects: number;
  totalProjects: number;
  parseSuccessRate: number;
  translatedChapters: number;
  failedTranslations: number;
  translationAttempts: number;
  translationSuccessRate: number;
  averageDurationMs: number;
  averagePromptTokens: number;
  averageCompletionTokens: number;
  averageTotalTokens: number;
  glossaryTerms: number;
}

export interface GlossaryTermInput {
  term_zh: string;
  term_en: string;
  explanation: string;
  confidence?: number;
}

export interface ProjectCharacterInput {
  name_zh: string;
  name_en: string;
  aliases?: string[];
  role?: string;
  description: string;
  confidence?: number;
}
