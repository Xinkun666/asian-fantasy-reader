export interface TokenEstimateBreakdown {
  chineseCharacters: number;
  asciiCharacters: number;
  otherCharacters: number;
  estimatedTokens: number;
}

export function estimateTokens(text: string): number {
  return estimateTokenBreakdown(text).estimatedTokens;
}

export function estimateTokenBreakdown(text: string): TokenEstimateBreakdown {
  const compactText = text.replace(/\s+/g, " ");
  const chineseCharacters = (compactText.match(/[\u3400-\u9fff]/g) ?? [])
    .length;
  const asciiCharacters = (compactText.match(/[\x00-\x7f]/g) ?? []).length;
  const otherCharacters = Math.max(
    compactText.length - chineseCharacters - asciiCharacters,
    0
  );

  const estimatedTokens = Math.ceil(
    chineseCharacters * 1.75 + asciiCharacters * 0.32 + otherCharacters * 0.8
  );

  return {
    chineseCharacters,
    asciiCharacters,
    otherCharacters,
    estimatedTokens,
  };
}
