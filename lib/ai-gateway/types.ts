export interface AIProviderConfig {
  name: string;
  baseUrl: string;
  apiKey: string;
  defaultModel: string;
  priority: number;
  timeoutMs?: number;
  inputCostPer1MTokens?: number;
  outputCostPer1MTokens?: number;
}

export interface AIProviderAttempt {
  provider: string;
  model: string;
  success: boolean;
  error?: string;
  durationMs?: number;
  promptTokens: number;
  completionTokens: number;
}

export interface AIChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AIRequest {
  task:
    | "translate_chapter"
    | "extract_glossary"
    | "summarize_book"
    | "extract_characters"
    | "generate_world_notes"
    | "chapter_recap"
    | "ask_reader";
  userId: string;
  input: Record<string, unknown> & {
    messages?: AIChatMessage[];
    temperature?: number;
    maxTokens?: number;
  };
  modelPreference?: "cheap" | "balanced" | "premium";
  timeoutMs?: number;
}

export interface AIResponse {
  success: boolean;
  data?: Record<string, unknown> & {
    content?: string;
  };
  error?: string;
  durationMs?: number;
  fallbackUsed?: boolean;
  attempts?: AIProviderAttempt[];
  usage?: {
    promptTokens: number;
    completionTokens: number;
    model: string;
    provider: string;
  };
}

export interface AIJob {
  id: string;
  userId: string;
  jobType: string;
  status: "queued" | "processing" | "completed" | "failed";
  inputRef: string;
  outputRef?: string;
  modelProvider: string;
  modelName: string;
  tokenInput: number;
  tokenOutput: number;
  creditCost: number;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}
