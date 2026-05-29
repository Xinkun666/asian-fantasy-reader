# Phase 4 Completion Report: Credits And Cost Control

## Scope Delivered

Phase 4 adds the internal operating layer for the AI Reader:

- User credit balance fields and initial credit grant support.
- Transaction-safe credit ledger through a PostgreSQL row-locking function.
- Service-role-only credit, AI job, and token-usage writes to prevent client-side ledger/cost forgery.
- Credit transactions with grant, admin adjustment, debit, and refund records.
- Automatic credit reservation before AI jobs and refund on failure or over-estimation.
- Token usage logs for AI jobs including provider, model, tokens, USD cost, credit cost, retry count, fallback flag, and cache status.
- Per-user daily token limit checks before metered AI calls.
- Usage warning data for users after 80% daily usage.
- Admin manual credit adjustment API and admin credit ledger page.
- Admin cost dashboard with summary cards, date/project/job/provider/user groupings, usage table, and cache stats.
- Multi-provider AI Gateway configuration through `AI_PROVIDERS` JSON with priority ordering and up to two fallback providers.
- Provider pricing metadata through env vars for USD and credit estimation.
- Private translation cache keyed by file hash, chapter hash, source text hash, glossary version, and model.
- Glossary version increment when project glossary changes, so cache misses after terminology edits.
- Reader translation estimate API and credit-aware batch confirmation UI.
- Insufficient credits modal and friendly daily-token-limit errors.

## Key Files

- Migration: `supabase/migrations/0004_credits_cost_control.sql`
- Credit ledger: `lib/credits/ledger.ts`
- Cost estimation: `lib/credits/costs.ts`
- Daily usage: `lib/credits/usage.ts`
- Admin cost aggregation: `lib/credits/admin.ts`
- Translation cache: `lib/reader/cache.ts`
- Metered Reader AI flow: `lib/reader/translation.ts`
- Multi-provider gateway: `lib/ai-gateway/config.ts`, `lib/ai-gateway/client.ts`
- User credits page: `app/[locale]/profile/credits/page.tsx`
- Admin cost dashboard: `app/[locale]/admin/costs/page.tsx`
- Admin credit ledger: `app/[locale]/admin/credits/page.tsx`

## Verification Notes

- Real debit/refund behavior requires Supabase migrations through `0004_credits_cost_control.sql`.
- Real provider fallback requires at least two configured providers in `AI_PROVIDERS`.
- Real cache hit verification requires translating the same chapter twice with unchanged `glossary_version`.
- The cache is private by default and matches only hashes, not source-text search.

## Suggested Manual E2E

1. Apply migrations through Phase 4.
2. Create/login as a user and open `/profile/credits`; confirm initial credits are granted once.
3. Upload a Reader project and estimate a translation batch.
4. Start translation and confirm a debit transaction appears.
5. Force provider failure or invalid API key and confirm refund transaction appears.
6. Translate the same unchanged chapter again and confirm cache status is `hit` in usage logs.
7. Edit/lock a glossary term and confirm project `glossary_version` increments.
8. Re-translate after glossary change and confirm cache miss.
9. Open `/admin/costs` as admin and verify token/cost dashboard rows.
10. Use `/admin/credits` to add credits manually and confirm user balance changes immediately.
