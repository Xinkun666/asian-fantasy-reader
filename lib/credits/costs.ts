import { getAIProviderConfigs } from "@/lib/ai-gateway/config";
import { getCreditsPerUSD, getMinCreditCost } from "./config";

export interface CreditCostEstimate {
  provider: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  costUsd: number;
  creditCost: number;
}

export function estimateCreditCost({
  provider,
  model,
  promptTokens,
  completionTokens,
  multiplier = 1,
}: {
  provider: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  multiplier?: number;
}): CreditCostEstimate {
  const pricing = getProviderPricing(provider, model);
  const costUsd = roundUSD(
    (promptTokens / 1_000_000) * pricing.inputCostPer1MTokens +
      (completionTokens / 1_000_000) * pricing.outputCostPer1MTokens
  );
  const creditCost = usdToCredits(costUsd, multiplier);

  return {
    provider,
    model,
    promptTokens,
    completionTokens,
    totalTokens: promptTokens + completionTokens,
    costUsd,
    creditCost,
  };
}

export function usdToCredits(costUsd: number, multiplier = 1) {
  const rawCredits = costUsd * getCreditsPerUSD() * multiplier;
  if (rawCredits <= 0) return 0;
  return Math.max(Math.ceil(rawCredits), getMinCreditCost());
}

export function getProviderPricing(providerName: string, model: string) {
  const providers = getAIProviderConfigs();
  const provider =
    providers.find(
      (item) => item.name === providerName && item.defaultModel === model
    ) ??
    providers.find((item) => item.name === providerName) ??
    providers[0];

  return {
    inputCostPer1MTokens: provider?.inputCostPer1MTokens ?? 0.27,
    outputCostPer1MTokens: provider?.outputCostPer1MTokens ?? 1.1,
  };
}

export function roundUSD(value: number) {
  return Math.round(value * 1_000_000) / 1_000_000;
}
