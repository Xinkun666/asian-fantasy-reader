import { createHash } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import type { ReaderChapter, ReaderProject } from "./types";

export function hashText(value: string) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

export function buildFileHash({
  userId,
  originalFilename,
  fileSize,
  content,
}: {
  userId: string;
  originalFilename: string;
  fileSize: number;
  content: string | Buffer;
}) {
  return hashText(
    `${userId}:${originalFilename}:${fileSize}:${Buffer.isBuffer(content) ? content.toString("base64") : content}`
  );
}

export function buildChapterHash(
  chapter: Pick<ReaderChapter, "chapter_number" | "title" | "original_text">
) {
  return hashText(
    `${chapter.chapter_number}:${chapter.title}:${chapter.original_text}`
  );
}

export function getSourceTextHash(
  chapter: Pick<ReaderChapter, "original_text" | "source_text_hash">
) {
  return chapter.source_text_hash || hashText(chapter.original_text);
}

export async function findTranslationCacheHit({
  userId,
  project,
  chapter,
  provider,
  model,
}: {
  userId: string;
  project: ReaderProject;
  chapter: ReaderChapter;
  provider: string;
  model: string;
}) {
  const supabase = await createClient();
  const fileHash =
    project.file_hash ?? hashText(`${project.id}:${project.original_filename}`);
  const chapterHash = chapter.chapter_hash ?? buildChapterHash(chapter);
  const sourceTextHash = getSourceTextHash(chapter);

  const { data } = await supabase
    .from("translation_cache")
    .select("*")
    .eq("user_id", userId)
    .eq("file_hash", fileHash)
    .eq("chapter_hash", chapterHash)
    .eq("source_text_hash", sourceTextHash)
    .eq("glossary_version", project.glossary_version)
    .eq("model", model)
    .maybeSingle();

  if (!data) return null;

  await supabase
    .from("translation_cache")
    .update({
      hit_count: Number(data.hit_count ?? 0) + 1,
      last_hit_at: new Date().toISOString(),
    })
    .eq("id", data.id)
    .eq("user_id", userId);

  return {
    id: String(data.id),
    translatedText: String(data.translated_text),
    provider: String(data.provider || provider),
    model: String(data.model || model),
  };
}

export async function storeTranslationCache({
  userId,
  project,
  chapter,
  provider,
  model,
  translatedText,
}: {
  userId: string;
  project: ReaderProject;
  chapter: ReaderChapter;
  provider: string;
  model: string;
  translatedText: string;
}) {
  const supabase = await createClient();
  const fileHash =
    project.file_hash ?? hashText(`${project.id}:${project.original_filename}`);
  const chapterHash = chapter.chapter_hash ?? buildChapterHash(chapter);
  const sourceTextHash = getSourceTextHash(chapter);

  await supabase.from("translation_cache").upsert(
    {
      user_id: userId,
      project_id: project.id,
      chapter_id: chapter.id,
      scope: "private",
      file_hash: fileHash,
      chapter_hash: chapterHash,
      source_text_hash: sourceTextHash,
      glossary_version: project.glossary_version,
      model,
      provider,
      translated_text: translatedText,
    },
    {
      onConflict:
        "user_id,file_hash,chapter_hash,source_text_hash,glossary_version,model",
    }
  );
}
