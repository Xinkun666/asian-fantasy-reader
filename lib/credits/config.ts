export const DEFAULT_INITIAL_CREDITS = 5000;
export const DEFAULT_DAILY_TOKEN_LIMIT = 1_000_000;
export const DEFAULT_CREDITS_PER_USD = 1000;
export const DEFAULT_MIN_CREDIT_COST = 1;

export function getInitialCredits() {
  return parsePositiveInteger(
    process.env.INITIAL_CREDITS ?? process.env.READER_INITIAL_CREDITS,
    DEFAULT_INITIAL_CREDITS
  );
}

export function getDefaultDailyTokenLimit() {
  return parsePositiveInteger(
    process.env.DAILY_TOKEN_LIMIT ?? process.env.READER_DAILY_TOKEN_LIMIT,
    DEFAULT_DAILY_TOKEN_LIMIT
  );
}

export function getCreditsPerUSD() {
  return parsePositiveInteger(
    process.env.CREDITS_PER_USD,
    DEFAULT_CREDITS_PER_USD
  );
}

export function getMinCreditCost() {
  return parsePositiveInteger(
    process.env.MIN_AI_CREDIT_COST,
    DEFAULT_MIN_CREDIT_COST
  );
}

function parsePositiveInteger(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : fallback;
}
