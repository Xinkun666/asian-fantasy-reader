import type { AIProviderConfig } from "./types";

interface RawProviderConfig {
  name?: string;
  baseUrl?: string;
  base_url?: string;
  apiKey?: string;
  api_key?: string;
  apiKeyEnv?: string;
  api_key_env?: string;
  model?: string;
  defaultModel?: string;
  default_model?: string;
  priority?: number;
  timeoutMs?: number;
  timeout_ms?: number;
  inputCostPer1MTokens?: number;
  input_cost_per_1m_tokens?: number;
  outputCostPer1MTokens?: number;
  output_cost_per_1m_tokens?: number;
}

export const DEFAULT_INPUT_COST_PER_1M_TOKENS = 0.27;
export const DEFAULT_OUTPUT_COST_PER_1M_TOKENS = 1.1;

export function hasAIProviderConfig() {
  return getAIProviderConfigs().length > 0;
}

export function getAIProviderConfig(): AIProviderConfig {
  const config = getAIProviderConfigs()[0];

  if (!config) {
    throw new Error(
      "Missing AI provider API key. Set AI_PROVIDERS, AI_PROVIDER_API_KEY, or DEEPSEEK_API_KEY in .env.local."
    );
  }

  return config;
}

export function getAIProviderConfigs(): AIProviderConfig[] {
  const multiProviderConfig = parseAIProvidersEnv();

  if (multiProviderConfig.length > 0) {
    return multiProviderConfig.sort((a, b) => a.priority - b.priority);
  }

  const apiKey =
    process.env.AI_PROVIDER_API_KEY ?? process.env.DEEPSEEK_API_KEY;

  if (!apiKey) return [];

  return [
    {
      name: process.env.AI_PROVIDER_NAME ?? "deepseek",
      baseUrl:
        process.env.AI_PROVIDER_BASE_URL ?? "https://api.deepseek.com/v1",
      apiKey,
      defaultModel: process.env.AI_PROVIDER_MODEL ?? "deepseek-chat",
      priority: 1,
      timeoutMs: Number(process.env.AI_PROVIDER_TIMEOUT_MS ?? 60_000),
      inputCostPer1MTokens: numberFromEnv(
        process.env.AI_PROVIDER_INPUT_COST_PER_1M_TOKENS,
        DEFAULT_INPUT_COST_PER_1M_TOKENS
      ),
      outputCostPer1MTokens: numberFromEnv(
        process.env.AI_PROVIDER_OUTPUT_COST_PER_1M_TOKENS,
        DEFAULT_OUTPUT_COST_PER_1M_TOKENS
      ),
    },
  ];
}

export function getPublicAIProviderSummaries() {
  return getAIProviderConfigs().map((provider) => ({
    name: provider.name,
    baseUrl: provider.baseUrl,
    defaultModel: provider.defaultModel,
    priority: provider.priority,
    timeoutMs: provider.timeoutMs,
    inputCostPer1MTokens: provider.inputCostPer1MTokens,
    outputCostPer1MTokens: provider.outputCostPer1MTokens,
    configured: true,
  }));
}

function parseAIProvidersEnv(): AIProviderConfig[] {
  const raw = process.env.AI_PROVIDERS;
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as RawProviderConfig[];
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map((provider, index) => normalizeProvider(provider, index))
      .filter((provider): provider is AIProviderConfig => Boolean(provider));
  } catch {
    return [];
  }
}

function normalizeProvider(
  rawProvider: RawProviderConfig,
  index: number
): AIProviderConfig | null {
  const apiKeyEnv = rawProvider.apiKeyEnv ?? rawProvider.api_key_env;
  const apiKey =
    rawProvider.apiKey ??
    rawProvider.api_key ??
    (apiKeyEnv ? process.env[apiKeyEnv] : undefined);

  if (!apiKey) return null;

  return {
    name: rawProvider.name ?? `provider-${index + 1}`,
    baseUrl:
      rawProvider.baseUrl ??
      rawProvider.base_url ??
      "https://api.deepseek.com/v1",
    apiKey,
    defaultModel:
      rawProvider.defaultModel ??
      rawProvider.default_model ??
      rawProvider.model ??
      "deepseek-chat",
    priority: Number(rawProvider.priority ?? index + 1),
    timeoutMs: Number(
      rawProvider.timeoutMs ?? rawProvider.timeout_ms ?? 60_000
    ),
    inputCostPer1MTokens: Number(
      rawProvider.inputCostPer1MTokens ??
        rawProvider.input_cost_per_1m_tokens ??
        DEFAULT_INPUT_COST_PER_1M_TOKENS
    ),
    outputCostPer1MTokens: Number(
      rawProvider.outputCostPer1MTokens ??
        rawProvider.output_cost_per_1m_tokens ??
        DEFAULT_OUTPUT_COST_PER_1M_TOKENS
    ),
  };
}

function numberFromEnv(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}
