# Phase 2 Technical Validation Report

Date: 2026-05-28

## Scope

Phase 2 validates the smallest Reader loop:

1. User uploads a private `.txt` file.
2. The server validates file type, size, and character count.
3. The parser splits the TXT into chapters.
4. The user selects 1-3 chapters for translation.
5. A single OpenAI-compatible provider translates the selected chapters with project glossary terms injected into the system prompt.
6. The bilingual reading page displays Chinese source text and English translation.
7. `ai_jobs` records model, provider, token usage, retry count, duration, and failure state.

## Implemented Controls

| Area | Implementation |
| --- | --- |
| File validation | `.txt` only, max 5MB, max 500,000 characters |
| TXT parsing | Recognizes Chinese `第X章`, English `Chapter N`, bracket headings, and safe numeric headings |
| Storage | Supabase private `reader_uploads` bucket with user-scoped RLS policies |
| Status flow | `reader_projects`: uploaded -> parsing -> parsed / failed |
| Translation states | `reader_chapters`: pending -> translating -> translated / failed |
| Provider strategy | One OpenAI-compatible provider, DeepSeek-compatible defaults, no fallback provider |
| Retry policy | Same-provider retry with 2s then 4s backoff |
| Timeout | 60s request timeout per AI call |
| Glossary | Scans first 3-5 chapters and stores project terms in `project_glossary_terms` |
| Metrics | Project and AI job metrics exposed on `/reader` and stored in `ai_jobs` |

## Validation Metrics Captured

The app now computes these values from persisted database records:

| Metric | Source |
| --- | --- |
| TXT parse success rate | `reader_projects.status` |
| Translation success rate | `ai_jobs.status` where `job_type = translate_chapter` |
| Single-chapter average duration | `ai_jobs.duration_ms` |
| Average prompt/completion/total tokens | `ai_jobs.prompt_tokens`, `ai_jobs.completion_tokens` |
| Glossary term count | `project_glossary_terms` |

## Current Local Verification

Local static checks passed after implementation:

- `npm run format:write`
- `npx tsc --noEmit --pretty false`

Full runtime provider validation requires real Supabase and AI provider credentials in `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
AI_PROVIDER_API_KEY=...
AI_PROVIDER_BASE_URL=https://api.deepseek.com/v1
AI_PROVIDER_MODEL=deepseek-chat
```

## Manual Acceptance Script

Use these checks after applying migrations to a Supabase project:

1. Create/login a normal user.
2. Open `/reader`.
3. Upload a `.txt` file under 5MB and 500,000 characters.
4. Confirm the project moves to `parsed` and chapters appear.
5. Click `Extract glossary` and confirm glossary terms appear in the database.
6. Select 1-3 chapters and click `Translate selected`.
7. Confirm selected chapters become `translated` or `failed` with visible errors.
8. Open `/reader/[projectId]/read` and verify Chinese source plus English translation are readable.
9. Click a highlighted glossary term in the Chinese text and verify the tooltip appears.
10. Inspect `ai_jobs` for provider, model, prompt tokens, completion tokens, duration, and retry count.

## Known Phase 2 Boundaries

- No EPUB/PDF upload.
- No whole-book translation.
- No multi-provider fallback.
- No credit deduction.
- No translation cache.
- No advanced reading modes.

These are intentionally deferred according to the project plan.
