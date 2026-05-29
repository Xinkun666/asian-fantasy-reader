import { aiGateway } from "@/lib/ai-gateway/client";
import {
  getAIProviderConfig,
  hasAIProviderConfig,
} from "@/lib/ai-gateway/config";
import {
  buildChapterRecapMessages,
  normalizeChapterRecap,
} from "@/lib/ai-gateway/prompts/chapter-recap";
import {
  buildCharacterExtractionMessages,
  parseCharacterResponse,
} from "@/lib/ai-gateway/prompts/extract-characters";
import {
  buildGlossaryExtractionMessages,
  parseGlossaryResponse,
} from "@/lib/ai-gateway/prompts/extract-glossary";
import {
  buildTranslationMessages,
  type GlossaryPromptTerm,
} from "@/lib/ai-gateway/prompts/translate-chapter";
import type { AIResponse } from "@/lib/ai-gateway/types";
import { estimateCreditCost } from "@/lib/credits/costs";
import {
  debitCredits,
  ensureInitialCreditsForUser,
  refundCredits,
} from "@/lib/credits/ledger";
import { assertDailyTokenBudget } from "@/lib/credits/usage";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import {
  CHARACTER_SCAN_CHAPTERS,
  GLOSSARY_SCAN_CHAPTERS,
  MAX_TRANSLATION_CHAPTERS,
  TRANSLATION_RETRY_DELAYS_MS,
  TRANSLATION_TIMEOUT_MS,
} from "./constants";
import { findTranslationCacheHit, storeTranslationCache } from "./cache";
import { estimateTokens } from "./token-estimator";
import type {
  AIJobRecord,
  AIJobType,
  BookGlossaryTerm,
  ProjectCharacterInput,
  ProjectGlossaryTerm,
  ReaderChapter,
  ReaderProject,
} from "./types";

type AIExecutableTask =
  | "translate_chapter"
  | "extract_glossary"
  | "chapter_recap"
  | "extract_characters";

export async function translateChaptersForUser({
  userId,
  chapterIds,
}: {
  userId: string;
  chapterIds: string[];
}) {
  const uniqueChapterIds = normalizeIds(chapterIds);

  if (uniqueChapterIds.length === 0) {
    throw new Error("Select at least one chapter to translate.");
  }

  if (uniqueChapterIds.length > MAX_TRANSLATION_CHAPTERS) {
    throw new Error("You can translate at most 10 chapters per batch.");
  }

  const supabase = await createClient();
  const { data: chapters, error } = await supabase
    .from("reader_chapters")
    .select("*")
    .eq("user_id", userId)
    .in("id", uniqueChapterIds)
    .order("chapter_number", { ascending: true });

  if (error) throw new Error(error.message);

  const readerChapters = (chapters ?? []) as ReaderChapter[];
  if (readerChapters.length !== uniqueChapterIds.length) {
    throw new Error("One or more selected chapters were not found.");
  }

  const projectIds = new Set(
    readerChapters.map((chapter) => chapter.project_id)
  );
  if (projectIds.size !== 1) {
    throw new Error("Translate chapters from one project at a time.");
  }

  return translateProjectBatchForUser({
    userId,
    projectId: readerChapters[0].project_id,
    chapterIds: uniqueChapterIds,
  });
}

export async function translateProjectBatchForUser({
  userId,
  projectId,
  chapterIds,
  startChapter,
  endChapter,
}: {
  userId: string;
  projectId: string;
  chapterIds?: string[];
  startChapter?: number;
  endChapter?: number;
}) {
  const uniqueChapterIds = normalizeIds(chapterIds ?? []);

  if (uniqueChapterIds.length > MAX_TRANSLATION_CHAPTERS) {
    throw new Error("You can translate at most 10 chapters per batch.");
  }

  if (!hasAIProviderConfig()) {
    throw new Error(
      "AI provider is not configured. Set AI_PROVIDER_API_KEY or DEEPSEEK_API_KEY."
    );
  }

  await ensureInitialCreditsForUser(userId);

  const supabase = await createClient();
  const project = await requireProject({ userId, projectId });
  const chapters = await selectChaptersForBatch({
    userId,
    projectId: project.id,
    chapterIds: uniqueChapterIds,
    startChapter,
    endChapter,
  });

  if (chapters.length === 0) {
    throw new Error("No chapters are available for this translation batch.");
  }

  await ensureNoActiveTranslation(userId);

  await supabase
    .from("reader_projects")
    .update({ status: "translating" })
    .eq("id", project.id)
    .eq("user_id", userId);

  const results = [];

  try {
    for (const chapter of chapters) {
      results.push(await translateSingleChapter({ userId, project, chapter }));
      await refreshProjectTranslationProgress({
        userId,
        projectId: project.id,
        status: "translating",
      });
    }

    await refreshProjectTranslationProgress({
      userId,
      projectId: project.id,
      status: "ready",
    });

    return {
      projectId: project.id,
      translatedCount: results.length,
      results,
    };
  } catch (error) {
    await refreshProjectTranslationProgress({
      userId,
      projectId: project.id,
      status: "ready",
    });
    throw error;
  }
}

export async function extractGlossaryForProject({
  userId,
  projectId,
}: {
  userId: string;
  projectId: string;
}) {
  if (!hasAIProviderConfig()) {
    throw new Error(
      "AI provider is not configured. Set AI_PROVIDER_API_KEY or DEEPSEEK_API_KEY."
    );
  }

  const supabase = await createClient();
  const project = await requireProject({ userId, projectId });

  const { data: chapters } = await supabase
    .from("reader_chapters")
    .select("*")
    .eq("project_id", project.id)
    .eq("user_id", userId)
    .order("chapter_number", { ascending: true })
    .limit(GLOSSARY_SCAN_CHAPTERS);

  const readerChapters = (chapters ?? []) as ReaderChapter[];

  if (readerChapters.length === 0) {
    throw new Error("Parse chapters before extracting glossary terms.");
  }

  const provider = getAIProviderConfig();
  const excerpt = readerChapters
    .map((chapter) => `# ${chapter.title}\n${chapter.original_text}`)
    .join("\n\n")
    .slice(0, 24_000);
  const messages = buildGlossaryExtractionMessages(excerpt);
  const estimatedPromptTokens = estimateTokens(
    messages.map((message) => message.content).join("\n")
  );
  const job = await createAIJob({
    userId,
    projectId,
    chapterId: null,
    jobType: "extract_glossary",
    provider: provider.name,
    model: provider.defaultModel,
    estimatedPromptTokens,
    estimatedCompletionTokens: 1200,
  });
  const startedAt = Date.now();

  try {
    const response = await executeWithRetries({
      userId,
      task: "extract_glossary",
      messages,
      maxTokens: 2400,
    });

    const content = String(response.data?.content ?? "");
    const terms = parseGlossaryResponse(content);
    const { data: existingTerms } = await supabase
      .from("project_glossary_terms")
      .select("term_zh,is_locked,updated_by_user")
      .eq("project_id", projectId)
      .eq("user_id", userId);
    const protectedTerms = new Set(
      (existingTerms ?? [])
        .filter((term) => term.is_locked || term.updated_by_user)
        .map((term) => term.term_zh)
    );
    const records = terms
      .filter((term) => !protectedTerms.has(term.term_zh))
      .map((term) => ({
        project_id: projectId,
        user_id: userId,
        term_zh: term.term_zh,
        term_en: term.term_en,
        explanation: term.explanation,
        confidence: term.confidence ?? 0.7,
        source: "ai",
        source_priority: 40,
        is_locked: false,
        updated_by_user: false,
      }));

    if (records.length > 0) {
      const { error } = await supabase
        .from("project_glossary_terms")
        .upsert(records, { onConflict: "project_id,term_zh" });

      if (error) throw new Error(error.message);
      await supabase.rpc("increment_project_glossary_version", {
        p_project_id: projectId,
      });
    }

    await completeAIJob(job, userId, {
      response,
      content,
      estimatedPromptTokens,
      estimatedCompletionTokens: 1200,
      startedAt,
      cacheStatus: "bypass",
    });

    return { terms };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Glossary extraction failed.";
    await failAIJob(job, userId, {
      message,
      startedAt,
      estimatedPromptTokens,
      estimatedCompletionTokens: 1200,
      cacheStatus: "bypass",
    });
    throw error;
  }
}

export async function extractCharactersForProject({
  userId,
  projectId,
}: {
  userId: string;
  projectId: string;
}) {
  if (!hasAIProviderConfig()) {
    throw new Error(
      "AI provider is not configured. Set AI_PROVIDER_API_KEY or DEEPSEEK_API_KEY."
    );
  }

  await requireProject({ userId, projectId });

  const supabase = await createClient();
  const { data: chapters } = await supabase
    .from("reader_chapters")
    .select("*")
    .eq("project_id", projectId)
    .eq("user_id", userId)
    .order("chapter_number", { ascending: true })
    .limit(CHARACTER_SCAN_CHAPTERS);

  const readerChapters = (chapters ?? []) as ReaderChapter[];
  const results: ProjectCharacterInput[] = [];

  for (const chapter of readerChapters) {
    const characters = await extractCharactersFromChapter({ userId, chapter });
    results.push(...characters);
  }

  return { characters: results };
}

export async function generateChapterRecapForChapter({
  userId,
  chapterId,
}: {
  userId: string;
  chapterId: string;
}) {
  if (!hasAIProviderConfig()) {
    throw new Error(
      "AI provider is not configured. Set AI_PROVIDER_API_KEY or DEEPSEEK_API_KEY."
    );
  }

  const supabase = await createClient();
  const { data: chapter } = await supabase
    .from("reader_chapters")
    .select("*")
    .eq("id", chapterId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!chapter) throw new Error("Chapter not found.");

  const readerChapter = chapter as ReaderChapter;
  const translatedText = readerChapter.translated_text?.trim();

  if (!translatedText) {
    throw new Error("Translate the chapter before generating a recap.");
  }

  const recap = await generateChapterRecapFromContent({
    userId,
    chapter: readerChapter,
    translatedText,
  });

  await supabase
    .from("reader_chapters")
    .update({ chapter_recap: recap })
    .eq("id", readerChapter.id)
    .eq("user_id", userId);

  return { recap };
}

async function translateSingleChapter({
  userId,
  project,
  chapter,
}: {
  userId: string;
  project: ReaderProject;
  chapter: ReaderChapter;
}) {
  const supabase = await createClient();
  const provider = getAIProviderConfig();
  const cachedTranslation = await findTranslationCacheHit({
    userId,
    project,
    chapter,
    provider: provider.name,
    model: provider.defaultModel,
  });

  if (cachedTranslation) {
    const cacheJob = await createAIJob({
      userId,
      projectId: chapter.project_id,
      chapterId: chapter.id,
      jobType: "translate_chapter",
      provider: cachedTranslation.provider,
      model: cachedTranslation.model,
      estimatedPromptTokens: 0,
      estimatedCompletionTokens: 0,
      cacheStatus: "hit",
      skipDebit: true,
    });

    await completeAIJob(cacheJob, userId, {
      response: {
        success: true,
        data: { content: cachedTranslation.translatedText },
        usage: {
          promptTokens: 0,
          completionTokens: 0,
          provider: cachedTranslation.provider,
          model: cachedTranslation.model,
        },
      },
      content: cachedTranslation.translatedText,
      estimatedPromptTokens: 0,
      estimatedCompletionTokens: 0,
      startedAt: Date.now(),
      cacheStatus: "hit",
    });

    const recap = await generateChapterRecapFromContent({
      userId,
      chapter,
      translatedText: cachedTranslation.translatedText,
    });

    await supabase
      .from("reader_chapters")
      .update({
        translation_status: "translated",
        translated_text: cachedTranslation.translatedText,
        chapter_recap: recap,
        translation_error: null,
        translated_at: new Date().toISOString(),
      })
      .eq("id", chapter.id)
      .eq("user_id", userId);

    return {
      chapterId: chapter.id,
      status: "translated" as const,
      cacheStatus: "hit" as const,
    };
  }

  const glossaryTerms = await loadTranslationGlossary({
    userId,
    projectId: chapter.project_id,
  });
  const messages = buildTranslationMessages({
    chapterTitle: chapter.title,
    chapterText: chapter.original_text,
    glossaryTerms,
  });
  const estimatedPromptTokens = estimateTokens(
    messages.map((message) => message.content).join("\n")
  );
  const estimatedCompletionTokens = Math.ceil(chapter.estimated_tokens * 0.55);
  const job = await createAIJob({
    userId,
    projectId: chapter.project_id,
    chapterId: chapter.id,
    jobType: "translate_chapter",
    provider: provider.name,
    model: provider.defaultModel,
    estimatedPromptTokens,
    estimatedCompletionTokens,
    cacheStatus: "miss",
  });
  const startedAt = Date.now();

  await supabase
    .from("reader_chapters")
    .update({
      translation_status: "translating",
      translation_error: null,
    })
    .eq("id", chapter.id)
    .eq("user_id", userId);

  try {
    const response = await executeWithRetries({
      userId,
      task: "translate_chapter",
      messages,
      maxTokens: Math.min(
        Math.max(estimatedCompletionTokens + 800, 1600),
        8000
      ),
    });
    const translatedText = String(response.data?.content ?? "").trim();

    if (!translatedText) {
      throw new Error("AI provider returned empty translation.");
    }

    const usage = await completeAIJob(job, userId, {
      response,
      content: translatedText,
      estimatedPromptTokens,
      estimatedCompletionTokens,
      startedAt,
      cacheStatus: "miss",
    });

    const recap = await generateChapterRecapFromContent({
      userId,
      chapter,
      translatedText,
    });

    await supabase
      .from("reader_chapters")
      .update({
        translation_status: "translated",
        translated_text: translatedText,
        chapter_recap: recap,
        translation_error: null,
        translated_at: new Date().toISOString(),
      })
      .eq("id", chapter.id)
      .eq("user_id", userId);

    await storeTranslationCache({
      userId,
      project,
      chapter,
      provider: usage.provider,
      model: usage.model,
      translatedText,
    }).catch(() => undefined);

    await extractCharactersFromChapter({
      userId,
      chapter: { ...chapter, translated_text: translatedText },
    }).catch(() => []);

    return { chapterId: chapter.id, status: "translated" as const };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Translation failed.";
    await supabase
      .from("reader_chapters")
      .update({
        translation_status: "failed",
        translation_error: message,
      })
      .eq("id", chapter.id)
      .eq("user_id", userId);
    await failAIJob(job, userId, {
      message,
      startedAt,
      estimatedPromptTokens,
      estimatedCompletionTokens,
      cacheStatus: "miss",
    });
    throw error;
  }
}

async function generateChapterRecapFromContent({
  userId,
  chapter,
  translatedText,
}: {
  userId: string;
  chapter: ReaderChapter;
  translatedText: string;
}) {
  const provider = getAIProviderConfig();
  const messages = buildChapterRecapMessages({
    chapterTitle: chapter.title,
    translatedText,
  });
  const estimatedPromptTokens = estimateTokens(
    messages.map((message) => message.content).join("\n")
  );
  const job = await createAIJob({
    userId,
    projectId: chapter.project_id,
    chapterId: chapter.id,
    jobType: "chapter_recap",
    provider: provider.name,
    model: provider.defaultModel,
    estimatedPromptTokens,
    estimatedCompletionTokens: 180,
  });
  const startedAt = Date.now();

  try {
    const response = await executeWithRetries({
      userId,
      task: "chapter_recap",
      messages,
      maxTokens: 240,
    });
    const recap = normalizeChapterRecap(String(response.data?.content ?? ""));

    if (!recap) throw new Error("AI provider returned an empty recap.");

    await completeAIJob(job, userId, {
      response,
      content: recap,
      estimatedPromptTokens,
      estimatedCompletionTokens: 180,
      startedAt,
      cacheStatus: "bypass",
    });

    return recap;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Chapter recap failed.";
    await failAIJob(job, userId, {
      message,
      startedAt,
      estimatedPromptTokens,
      estimatedCompletionTokens: 180,
      cacheStatus: "bypass",
    });

    return buildFallbackRecap(translatedText);
  }
}

async function extractCharactersFromChapter({
  userId,
  chapter,
}: {
  userId: string;
  chapter: ReaderChapter;
}) {
  const provider = getAIProviderConfig();
  const messages = buildCharacterExtractionMessages({
    chapterTitle: chapter.title,
    originalText: chapter.original_text,
    translatedText: chapter.translated_text,
  });
  const estimatedPromptTokens = estimateTokens(
    messages.map((message) => message.content).join("\n")
  );
  const job = await createAIJob({
    userId,
    projectId: chapter.project_id,
    chapterId: chapter.id,
    jobType: "extract_characters",
    provider: provider.name,
    model: provider.defaultModel,
    estimatedPromptTokens,
    estimatedCompletionTokens: 900,
  });
  const startedAt = Date.now();

  try {
    const response = await executeWithRetries({
      userId,
      task: "extract_characters",
      messages,
      maxTokens: 1600,
    });
    const content = String(response.data?.content ?? "");
    const characters = parseCharacterResponse(content);

    if (characters.length > 0) {
      await upsertCharacters({ userId, chapter, characters });
    }

    await completeAIJob(job, userId, {
      response,
      content,
      estimatedPromptTokens,
      estimatedCompletionTokens: 900,
      startedAt,
      cacheStatus: "bypass",
    });

    return characters;
  } catch (error) {
    await failAIJob(job, userId, {
      message:
        error instanceof Error ? error.message : "Character extraction failed.",
      startedAt,
      estimatedPromptTokens,
      estimatedCompletionTokens: 900,
      cacheStatus: "bypass",
    });
    return [];
  }
}

async function upsertCharacters({
  userId,
  chapter,
  characters,
}: {
  userId: string;
  chapter: ReaderChapter;
  characters: ProjectCharacterInput[];
}) {
  const supabase = await createClient();
  const records = characters.map((character) => ({
    project_id: chapter.project_id,
    user_id: userId,
    name_zh: character.name_zh,
    name_en: character.name_en,
    aliases: character.aliases ?? [],
    role: character.role ?? "",
    description: character.description,
    first_seen_chapter_id: chapter.id,
    confidence: character.confidence ?? 0.7,
    source: "ai",
  }));

  const { error } = await supabase
    .from("project_characters")
    .upsert(records, { onConflict: "project_id,name_zh" });

  if (error) throw new Error(error.message);
}

async function requireProject({
  userId,
  projectId,
}: {
  userId: string;
  projectId: string;
}) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reader_projects")
    .select("*")
    .eq("id", projectId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data) {
    throw new Error(error?.message ?? "Reader project not found.");
  }

  return data as ReaderProject;
}

async function selectChaptersForBatch({
  userId,
  projectId,
  chapterIds,
  startChapter,
  endChapter,
}: {
  userId: string;
  projectId: string;
  chapterIds: string[];
  startChapter?: number;
  endChapter?: number;
}) {
  const supabase = await createClient();

  if (chapterIds.length > 0) {
    const { data, error } = await supabase
      .from("reader_chapters")
      .select("*")
      .eq("project_id", projectId)
      .eq("user_id", userId)
      .in("id", chapterIds)
      .order("chapter_number", { ascending: true });

    if (error) throw new Error(error.message);
    const chapters = (data ?? []) as ReaderChapter[];

    if (chapters.length !== chapterIds.length) {
      throw new Error("One or more selected chapters were not found.");
    }

    return chapters;
  }

  let query = supabase
    .from("reader_chapters")
    .select("*")
    .eq("project_id", projectId)
    .eq("user_id", userId)
    .neq("translation_status", "translated")
    .order("chapter_number", { ascending: true })
    .limit(MAX_TRANSLATION_CHAPTERS);

  if (Number.isFinite(startChapter)) {
    query = query.gte("chapter_number", startChapter as number);
  }

  if (Number.isFinite(endChapter)) {
    query = query.lte("chapter_number", endChapter as number);
  }

  const { data, error } = await query;

  if (error) throw new Error(error.message);
  return (data ?? []) as ReaderChapter[];
}

async function ensureNoActiveTranslation(userId: string) {
  const supabase = await createClient();
  const [{ data: activeJobs }, { data: activeChapters }] = await Promise.all([
    supabase
      .from("ai_jobs")
      .select("id")
      .eq("user_id", userId)
      .eq("job_type", "translate_chapter")
      .eq("status", "processing")
      .limit(1),
    supabase
      .from("reader_chapters")
      .select("id")
      .eq("user_id", userId)
      .eq("translation_status", "translating")
      .limit(1),
  ]);

  if ((activeJobs?.length ?? 0) > 0 || (activeChapters?.length ?? 0) > 0) {
    throw new Error(
      "You already have an active translation task. Wait for it to finish before starting another batch."
    );
  }
}

async function loadTranslationGlossary({
  userId,
  projectId,
}: {
  userId: string;
  projectId: string;
}): Promise<GlossaryPromptTerm[]> {
  const supabase = await createClient();
  const [{ data: projectTerms }, { data: globalTerms }] = await Promise.all([
    supabase
      .from("project_glossary_terms")
      .select("*")
      .eq("project_id", projectId)
      .eq("user_id", userId)
      .order("is_locked", { ascending: false })
      .order("source_priority", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("book_glossary_terms")
      .select("*")
      .order("priority", { ascending: true })
      .limit(80),
  ]);

  const project = (projectTerms ?? []) as ProjectGlossaryTerm[];
  const projectTermNames = new Set(project.map((term) => term.term_zh));
  const locked = project
    .filter((term) => term.is_locked)
    .map((term) => ({ ...term, priorityLabel: "LOCKED_USER" as const }));
  const unlocked = project
    .filter((term) => !term.is_locked)
    .map((term) => ({ ...term, priorityLabel: "PROJECT" as const }));
  const platform = ((globalTerms ?? []) as BookGlossaryTerm[])
    .filter((term) => !projectTermNames.has(term.term_zh))
    .map((term) => ({ ...term, priorityLabel: "PLATFORM" as const }));

  return [...locked, ...unlocked, ...platform].slice(0, 120);
}

async function refreshProjectTranslationProgress({
  userId,
  projectId,
  status,
}: {
  userId: string;
  projectId: string;
  status: ReaderProject["status"];
}) {
  const supabase = await createClient();
  const { data: chapters } = await supabase
    .from("reader_chapters")
    .select("original_char_count,translation_status")
    .eq("project_id", projectId)
    .eq("user_id", userId);
  const readerChapters = (chapters ?? []) as Pick<
    ReaderChapter,
    "original_char_count" | "translation_status"
  >[];
  const totalChars = readerChapters.reduce(
    (total, chapter) => total + chapter.original_char_count,
    0
  );
  const translatedChars = readerChapters
    .filter((chapter) => chapter.translation_status === "translated")
    .reduce((total, chapter) => total + chapter.original_char_count, 0);

  await supabase
    .from("reader_projects")
    .update({
      status,
      total_chars: totalChars,
      translated_chars: translatedChars,
    })
    .eq("id", projectId)
    .eq("user_id", userId);
}

async function executeWithRetries({
  userId,
  task,
  messages,
  maxTokens,
}: {
  userId: string;
  task: AIExecutableTask;
  messages: Parameters<typeof aiGateway.execute>[0]["input"]["messages"];
  maxTokens: number;
}) {
  let lastError = "AI provider failed.";

  for (
    let attempt = 0;
    attempt <= TRANSLATION_RETRY_DELAYS_MS.length;
    attempt += 1
  ) {
    const response = await aiGateway.execute({
      task,
      userId,
      input: {
        messages,
        maxTokens,
        temperature: task === "translate_chapter" ? 0.25 : 0.15,
      },
      timeoutMs: TRANSLATION_TIMEOUT_MS,
    });

    if (response.success) {
      return { ...response, retryCount: attempt };
    }

    lastError = response.error ?? lastError;

    const delay = TRANSLATION_RETRY_DELAYS_MS[attempt];
    if (delay) await sleep(delay);
  }

  throw new Error(lastError);
}

async function createAIJob({
  userId,
  projectId,
  chapterId,
  jobType,
  provider,
  model,
  estimatedPromptTokens,
  estimatedCompletionTokens,
  cacheStatus = "miss",
  skipDebit = false,
}: {
  userId: string;
  projectId: string | null;
  chapterId: string | null;
  jobType: AIJobType;
  provider: string;
  model: string;
  estimatedPromptTokens: number;
  estimatedCompletionTokens: number;
  cacheStatus?: "hit" | "miss" | "bypass";
  skipDebit?: boolean;
}) {
  const supabase = await createServiceClient();
  const estimate = estimateCreditCost({
    provider,
    model,
    promptTokens: estimatedPromptTokens,
    completionTokens: estimatedCompletionTokens,
  });
  const reservedCreditCost = skipDebit ? 0 : estimate.creditCost;

  if (!skipDebit) {
    await assertDailyTokenBudget(userId, estimate.totalTokens);
  }

  const { data, error } = await supabase
    .from("ai_jobs")
    .insert({
      user_id: userId,
      project_id: projectId,
      chapter_id: chapterId,
      job_type: jobType,
      provider,
      model,
      status: "processing",
      estimated_prompt_tokens: estimatedPromptTokens,
      estimated_completion_tokens: estimatedCompletionTokens,
      reserved_credit_cost: reservedCreditCost,
      cache_status: cacheStatus,
      cost_usd: estimate.costUsd,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to create AI job.");
  }

  const job = data as AIJobRecord;

  if (reservedCreditCost > 0) {
    try {
      await debitCredits({
        userId,
        amount: reservedCreditCost,
        description: `Reserved ${reservedCreditCost} credits for ${jobType}.`,
        aiJobId: job.id,
        projectId,
        metadata: {
          jobType,
          provider,
          model,
          estimatedPromptTokens,
          estimatedCompletionTokens,
        },
      });
    } catch (error) {
      await updateAIJob(job.id, userId, {
        status: "failed",
        error_message:
          error instanceof Error && error.message === "INSUFFICIENT_CREDITS"
            ? "Insufficient credits."
            : error instanceof Error
              ? error.message
              : "Credit reservation failed.",
      });
      throw error instanceof Error && error.message === "INSUFFICIENT_CREDITS"
        ? new Error("INSUFFICIENT_CREDITS")
        : error;
    }
  }

  return job;
}

async function completeAIJob(
  job: AIJobRecord,
  userId: string,
  {
    response,
    content,
    estimatedPromptTokens,
    estimatedCompletionTokens,
    startedAt,
    cacheStatus,
  }: {
    response: AIResponse & { retryCount?: number };
    content: string;
    estimatedPromptTokens: number;
    estimatedCompletionTokens: number;
    startedAt: number;
    cacheStatus: "hit" | "miss" | "bypass";
  }
) {
  const promptTokens = response.usage?.promptTokens ?? estimatedPromptTokens;
  const completionTokens =
    response.usage?.completionTokens ??
    (content ? estimateTokens(content) : estimatedCompletionTokens);
  const provider = response.usage?.provider ?? job.provider;
  const model = response.usage?.model ?? job.model;
  const costEstimate =
    cacheStatus === "hit"
      ? {
          costUsd: 0,
          creditCost: 0,
        }
      : estimateCreditCost({
          provider,
          model,
          promptTokens,
          completionTokens,
        });
  const reservedCredits = job.reserved_credit_cost ?? 0;
  const chargedCreditCost = Math.min(
    reservedCredits || costEstimate.creditCost,
    costEstimate.creditCost
  );
  const refundableCredits = Math.max(reservedCredits - chargedCreditCost, 0);

  if (refundableCredits > 0) {
    await refundCredits({
      userId,
      amount: refundableCredits,
      description: `Refunded unused credits for ${job.job_type}.`,
      aiJobId: job.id,
      projectId: job.project_id,
      metadata: {
        jobType: job.job_type,
        reservedCredits,
        actualCredits: chargedCreditCost,
      },
    }).catch(() => null);
  }

  await updateAIJob(job.id, userId, {
    status: "completed",
    provider,
    model,
    prompt_tokens: promptTokens,
    completion_tokens: completionTokens,
    duration_ms: response.durationMs ?? Date.now() - startedAt,
    retry_count: response.retryCount ?? 0,
    error_message: null,
    credit_cost: chargedCreditCost,
    refunded_credit_cost: refundableCredits,
    cost_usd: costEstimate.costUsd,
    cache_status: cacheStatus,
    fallback_used: Boolean(response.fallbackUsed),
  });

  await logTokenUsage({
    job,
    userId,
    provider,
    model,
    promptTokens,
    completionTokens,
    costUsd: costEstimate.costUsd,
    creditCost: chargedCreditCost,
    retryCount: response.retryCount ?? 0,
    fallbackUsed: Boolean(response.fallbackUsed),
    cacheStatus,
    errorMessage: null,
  });

  return {
    provider,
    model,
    promptTokens,
    completionTokens,
    costUsd: costEstimate.costUsd,
    creditCost: chargedCreditCost,
  };
}

async function failAIJob(
  job: AIJobRecord,
  userId: string,
  {
    message,
    startedAt,
    estimatedPromptTokens,
    estimatedCompletionTokens,
    cacheStatus,
  }: {
    message: string;
    startedAt: number;
    estimatedPromptTokens: number;
    estimatedCompletionTokens: number;
    cacheStatus: "hit" | "miss" | "bypass";
  }
) {
  const refundableCredits = Math.max(
    (job.reserved_credit_cost ?? 0) - (job.refunded_credit_cost ?? 0),
    0
  );

  if (refundableCredits > 0) {
    await refundCredits({
      userId,
      amount: refundableCredits,
      description: `Refunded failed ${job.job_type} job.`,
      aiJobId: job.id,
      projectId: job.project_id,
      metadata: {
        jobType: job.job_type,
        reason: message,
      },
    }).catch(() => null);
  }

  await updateAIJob(job.id, userId, {
    status: "failed",
    duration_ms: Date.now() - startedAt,
    error_message: message,
    refunded_credit_cost: refundableCredits,
    credit_cost: 0,
    cache_status: cacheStatus,
  });

  await logTokenUsage({
    job,
    userId,
    provider: job.provider,
    model: job.model,
    promptTokens: 0,
    completionTokens: 0,
    costUsd: 0,
    creditCost: 0,
    retryCount: 0,
    fallbackUsed: false,
    cacheStatus,
    errorMessage: message,
    estimatedPromptTokens,
    estimatedCompletionTokens,
  });
}

async function logTokenUsage({
  job,
  userId,
  provider,
  model,
  promptTokens,
  completionTokens,
  costUsd,
  creditCost,
  retryCount,
  fallbackUsed,
  cacheStatus,
  errorMessage,
}: {
  job: AIJobRecord;
  userId: string;
  provider: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  costUsd: number;
  creditCost: number;
  retryCount: number;
  fallbackUsed: boolean;
  cacheStatus: "hit" | "miss" | "bypass";
  errorMessage: string | null;
  estimatedPromptTokens?: number;
  estimatedCompletionTokens?: number;
}) {
  const supabase = await createServiceClient();
  await supabase.from("token_usage_logs").insert({
    job_id: job.id,
    user_id: userId,
    project_id: job.project_id,
    chapter_id: job.chapter_id,
    job_type: job.job_type,
    provider,
    model,
    prompt_tokens: promptTokens,
    completion_tokens: completionTokens,
    cost_usd: costUsd,
    credit_cost: creditCost,
    retry_count: retryCount,
    fallback_used: fallbackUsed,
    is_retry: retryCount > 0,
    cache_status: cacheStatus,
    error_message: errorMessage,
  });
}

async function updateAIJob(
  jobId: string,
  userId: string,
  values: Partial<AIJobRecord>
) {
  const supabase = await createServiceClient();
  await supabase
    .from("ai_jobs")
    .update(values)
    .eq("id", jobId)
    .eq("user_id", userId);
}

function buildFallbackRecap(translatedText: string) {
  const words = translatedText
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 90)
    .join(" ");

  return words
    ? `${words.replace(/[,.!?;:]?$/, "")}...`
    : "This chapter has been translated, but the automatic recap could not be generated.";
}

function normalizeIds(ids: string[]) {
  return [...new Set(ids.map((id) => id.trim()).filter(Boolean))];
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
