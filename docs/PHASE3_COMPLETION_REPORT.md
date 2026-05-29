# Phase 3 Completion Report: AI Reader MVP Full Loop

## Scope Delivered

Phase 3 turns the Reader from a technical validation into an end-to-end MVP:

- TXT and EPUB uploads up to 20MB.
- Server-side EPUB parsing through ZIP central directory, OPF spine, and XHTML/HTML extraction, with HTML fallback.
- Reader project schema extensions for `file_type`, `total_chars`, `translated_chars`, `translating` / `ready`, and resume-reading fields.
- Chapter schema extensions for `chapter_recap`, `reading_progress`, and `last_read_at`.
- Project glossary locking and priority fields.
- Platform glossary table with 55 seeded xianxia/wuxia terms.
- Project character table and editable character management.
- Batch translation API with a maximum of 10 chapters per batch.
- Single active translation task enforcement per user.
- Translation glossary priority injection: locked user terms, project terms, platform global terms, then model judgment.
- Automatic chapter recap generation after translation, with a safe fallback recap if the recap job fails.
- Character extraction during translation plus manual project-level extraction.
- Four reading modes: English only, Chinese only, side-by-side bilingual, and paragraph comparison.
- No-refresh reading mode switch with local preference persistence.
- AI assistant panel with chapter recap, glossary, and character lists.
- Reading progress tracking and project-level resume fields.
- Project deletion remains storage-aware and benefits from cascade deletion for chapters, glossary, jobs, and characters.
- Reader entry points on the home/detail flow now describe the full Reader MVP.

## Key Files

- Migration: `supabase/migrations/0003_reader_mvp.sql`
- EPUB parser: `lib/reader/epub-parser.ts`
- Project parsing: `lib/reader/projects.ts`
- Batch translation / glossary / recap / characters: `lib/reader/translation.ts`
- Reading progress: `lib/reader/progress.ts`
- Project API: `app/api/reader/projects/[id]/translate/route.ts`
- Progress API: `app/api/reader/chapters/[id]/progress/route.ts`
- Glossary APIs: `app/api/reader/projects/[id]/glossary/*`
- Character APIs: `app/api/reader/projects/[id]/characters/*`
- AI APIs: `app/api/ai/extract-project-glossary`, `app/api/ai/extract-characters`, `app/api/ai/chapter-recap`
- Reader UI: `components/reader/ReaderLayout.tsx`, `ReadingArea.tsx`, `ChapterBatchSelector.tsx`, `AIAssistantPanel.tsx`
- Management UI: `components/reader/GlossaryTable.tsx`, `components/reader/CharacterTable.tsx`

## Notes And Limits

- Phase 3 intentionally does not add whole-book one-click translation. The UI and API enforce batches of up to 10 chapters.
- Phase 3 does not add credit charging. The estimate modal previews token load only.
- Real upload and translation require Supabase env vars, the Phase 3 migration, and AI provider env vars.
- EPUB parsing targets common EPUB2/EPUB3 files with OPF spine; malformed or DRM-protected EPUB files are expected to fail with a clear error.

## Verification Plan

Run the following after applying migrations and env vars:

1. Upload a TXT under 20MB and confirm immediate parsing.
2. Upload a common EPUB and confirm chapters are created from spine order.
3. Extract glossary and lock at least one term.
4. Translate chapters 1-10, then continue with 11-20.
5. Confirm chapter recaps and characters appear after translation.
6. Switch all four reader modes without page refresh.
7. Scroll in the reader, leave, reopen, and confirm resume behavior.
8. Delete a project and confirm storage object plus related DB rows are removed.
