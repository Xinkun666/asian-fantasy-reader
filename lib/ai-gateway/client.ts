import { getAIProviderConfigs, hasAIProviderConfig } from "./config";
import type { AIProviderAttempt, AIRequest, AIResponse } from "./types";
import type { AIProvider } from "./provider";
import { OpenAICompatibleProvider } from "./providers/openai-compatible";

const MAX_PROVIDER_ATTEMPTS = 3;

export class AIGateway {
  private providers: AIProvider[] = [];

  registerProvider(provider: AIProvider): void {
    this.providers.push(provider);
    this.providers.sort((a, b) => a.priority - b.priority);
  }

  async execute(request: AIRequest): Promise<AIResponse> {
    const providers = this.providers.slice(0, MAX_PROVIDER_ATTEMPTS);

    if (providers.length === 0) {
      return {
        success: false,
        error: `No AI providers configured for task "${request.task}"`,
      };
    }

    const attempts: AIProviderAttempt[] = [];
    let lastError = "AI provider failed.";

    for (const provider of providers) {
      const response = await provider.complete(request);
      const usage = response.usage ?? {
        promptTokens: 0,
        completionTokens: 0,
        model: provider.model,
        provider: provider.name,
      };

      attempts.push({
        provider: usage.provider,
        model: usage.model,
        success: response.success,
        error: response.error,
        durationMs: response.durationMs,
        promptTokens: usage.promptTokens,
        completionTokens: usage.completionTokens,
      });

      if (response.success) {
        return {
          ...response,
          attempts,
          fallbackUsed: attempts.length > 1,
        };
      }

      lastError = response.error ?? lastError;
    }

    return {
      success: false,
      error: lastError,
      attempts,
      fallbackUsed: attempts.length > 1,
      usage: attempts.at(-1)
        ? {
            promptTokens: attempts.at(-1)?.promptTokens ?? 0,
            completionTokens: attempts.at(-1)?.completionTokens ?? 0,
            model: attempts.at(-1)?.model ?? providers[0].model,
            provider: attempts.at(-1)?.provider ?? providers[0].name,
          }
        : undefined,
    };
  }

  getRegisteredProviders(): string[] {
    return this.providers.map((p) => p.name);
  }
}

export function createConfiguredAIGateway() {
  const gateway = new AIGateway();

  if (hasAIProviderConfig()) {
    getAIProviderConfigs().forEach((config) => {
      gateway.registerProvider(new OpenAICompatibleProvider(config));
    });
  }

  return gateway;
}

export const aiGateway = createConfiguredAIGateway();
