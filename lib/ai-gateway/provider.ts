import type { AIProviderConfig, AIRequest, AIResponse } from "./types";

export abstract class AIProvider {
  protected config: AIProviderConfig;

  constructor(config: AIProviderConfig) {
    this.config = config;
  }

  get name(): string {
    return this.config.name;
  }

  get model(): string {
    return this.config.defaultModel;
  }

  get priority(): number {
    return this.config.priority;
  }

  get pricing() {
    return {
      inputCostPer1MTokens: this.config.inputCostPer1MTokens ?? 0,
      outputCostPer1MTokens: this.config.outputCostPer1MTokens ?? 0,
    };
  }

  abstract complete(request: AIRequest): Promise<AIResponse>;
}
