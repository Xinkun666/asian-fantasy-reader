import { AIProvider } from "../provider";
import type { AIChatMessage, AIRequest, AIResponse } from "../types";

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
  };
  error?: {
    message?: string;
  };
}

export class OpenAICompatibleProvider extends AIProvider {
  async complete(request: AIRequest): Promise<AIResponse> {
    const messages = getMessages(request);

    if (messages.length === 0) {
      return { success: false, error: "AI request is missing chat messages." };
    }

    const startedAt = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      request.timeoutMs ?? this.config.timeoutMs ?? 60_000
    );

    try {
      const response = await fetch(
        `${this.config.baseUrl.replace(/\/$/, "")}/chat/completions`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.config.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: this.config.defaultModel,
            messages,
            temperature: request.input.temperature ?? 0.25,
            max_tokens: request.input.maxTokens ?? 4096,
          }),
          signal: controller.signal,
        }
      );

      const body = (await response
        .json()
        .catch(() => ({}))) as ChatCompletionResponse;

      if (!response.ok) {
        return {
          success: false,
          error:
            body.error?.message ?? `AI provider returned ${response.status}.`,
          durationMs: Date.now() - startedAt,
          usage: {
            promptTokens: 0,
            completionTokens: 0,
            model: this.config.defaultModel,
            provider: this.config.name,
          },
        };
      }

      const content = body.choices?.[0]?.message?.content?.trim();

      if (!content) {
        return {
          success: false,
          error: "AI provider returned an empty response.",
          durationMs: Date.now() - startedAt,
          usage: {
            promptTokens: body.usage?.prompt_tokens ?? 0,
            completionTokens: body.usage?.completion_tokens ?? 0,
            model: this.config.defaultModel,
            provider: this.config.name,
          },
        };
      }

      return {
        success: true,
        data: { content },
        durationMs: Date.now() - startedAt,
        usage: {
          promptTokens: body.usage?.prompt_tokens ?? 0,
          completionTokens: body.usage?.completion_tokens ?? 0,
          model: this.config.defaultModel,
          provider: this.config.name,
        },
      };
    } catch (error) {
      const message =
        error instanceof Error && error.name === "AbortError"
          ? "AI provider request timed out."
          : error instanceof Error
            ? error.message
            : "Unknown AI provider error.";

      return {
        success: false,
        error: message,
        durationMs: Date.now() - startedAt,
        usage: {
          promptTokens: 0,
          completionTokens: 0,
          model: this.config.defaultModel,
          provider: this.config.name,
        },
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}

function getMessages(request: AIRequest): AIChatMessage[] {
  const messages = request.input.messages;
  return Array.isArray(messages) ? messages : [];
}
