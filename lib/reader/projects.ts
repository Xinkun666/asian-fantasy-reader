import { createClient } from "@/lib/supabase/server";
import { READER_UPLOAD_BUCKET } from "@/lib/reader/constants";
import { parseEpubChapters } from "@/lib/reader/epub-parser";
import { buildChapterHash, buildFileHash, hashText } from "@/lib/reader/cache";
import {
  detectReaderFileType,
  normalizeTxt,
  parseTxtChapters,
  validateTxtContent,
} from "@/lib/reader/parser";
import type {
  ParseResult,
  ReaderFileType,
  ReaderProject,
} from "@/lib/reader/types";

export function makeSafeStorageFileName(fileName: string) {
  const safe = fileName
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();

  return safe || `upload-${Date.now()}`;
}

export function titleFromFileName(fileName: string) {
  return (
    fileName
      .replace(/\.(txt|epub)$/i, "")
      .replace(/[-_]+/g, " ")
      .trim() || "Untitled Reader Project"
  );
}

export async function createParsedProjectFromText({
  userId,
  title,
  originalFilename,
  text,
  fileSize,
  storagePath,
}: {
  userId: string;
  title: string;
  originalFilename: string;
  text: string;
  fileSize: number;
  storagePath?: string | null;
}) {
  const normalized = normalizeTxt(text);
  const validation = validateTxtContent(normalized);

  if (!validation.ok) {
    throw new Error(validation.error ?? "Invalid TXT content.");
  }

  return createParsedProjectFromParseResult({
    userId,
    title,
    originalFilename,
    fileSize,
    storagePath,
    fileType: "txt",
    fileHash: buildFileHash({
      userId,
      originalFilename,
      fileSize,
      content: normalized,
    }),
    parseResult: parseTxtChapters(normalized),
  });
}

export async function createParsedProjectFromEpub({
  userId,
  title,
  originalFilename,
  buffer,
  fileSize,
  storagePath,
}: {
  userId: string;
  title: string;
  originalFilename: string;
  buffer: Buffer;
  fileSize: number;
  storagePath?: string | null;
}) {
  return createParsedProjectFromParseResult({
    userId,
    title,
    originalFilename,
    fileSize,
    storagePath,
    fileType: "epub",
    fileHash: buildFileHash({
      userId,
      originalFilename,
      fileSize,
      content: buffer,
    }),
    parseResult: parseEpubChapters(buffer),
  });
}

async function createParsedProjectFromParseResult({
  userId,
  title,
  originalFilename,
  fileSize,
  storagePath,
  fileType,
  fileHash,
  parseResult,
}: {
  userId: string;
  title: string;
  originalFilename: string;
  fileSize: number;
  storagePath?: string | null;
  fileType: ReaderFileType;
  fileHash: string;
  parseResult: ParseResult;
}) {
  const supabase = await createClient();
  const { data: project, error: projectError } = await supabase
    .from("reader_projects")
    .insert({
      user_id: userId,
      title,
      original_filename: originalFilename,
      storage_path: storagePath ?? null,
      file_size: fileSize,
      file_type: fileType,
      file_hash: fileHash,
      char_count: parseResult.charCount,
      total_chars: parseResult.charCount,
      translated_chars: 0,
      chapter_count: 0,
      status: "uploaded",
    })
    .select("*")
    .single();

  if (projectError || !project) {
    throw new Error(
      projectError?.message ?? "Unable to create reader project."
    );
  }

  return persistParseResult(project as ReaderProject, parseResult);
}

export async function parseProjectFromStorage(
  projectId: string,
  userId: string
) {
  const supabase = await createClient();
  const { data: project, error } = await supabase
    .from("reader_projects")
    .select("*")
    .eq("id", projectId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !project) {
    throw new Error(error?.message ?? "Reader project not found.");
  }

  const readerProject = project as ReaderProject;

  if (!readerProject.storage_path) {
    throw new Error("Reader project does not have an uploaded file.");
  }

  const { data: file, error: downloadError } = await supabase.storage
    .from(READER_UPLOAD_BUCKET)
    .download(readerProject.storage_path);

  if (downloadError || !file) {
    throw new Error(downloadError?.message ?? "Unable to download file.");
  }

  const fileType =
    readerProject.file_type ??
    detectReaderFileType(readerProject.original_filename) ??
    "txt";
  const content =
    fileType === "epub"
      ? Buffer.from(await file.arrayBuffer())
      : await file.text();
  const parseResult =
    fileType === "epub"
      ? parseEpubChapters(content as Buffer)
      : parseTxtChapters(content as string);
  const fileHash = buildFileHash({
    userId,
    originalFilename: readerProject.original_filename,
    fileSize: readerProject.file_size,
    content,
  });

  return persistParseResult(
    { ...readerProject, file_hash: fileHash },
    parseResult
  );
}

export async function parseAndPersistProject(
  project: ReaderProject,
  text: string
): Promise<{ project: ReaderProject; parseResult: ParseResult }> {
  return persistParseResult(project, parseTxtChapters(text));
}

async function persistParseResult(
  project: ReaderProject,
  parseResult: ParseResult
): Promise<{ project: ReaderProject; parseResult: ParseResult }> {
  const supabase = await createClient();

  await supabase
    .from("reader_projects")
    .update({ status: "parsing", parse_started_at: new Date().toISOString() })
    .eq("id", project.id)
    .eq("user_id", project.user_id);

  try {
    await supabase
      .from("reader_chapters")
      .delete()
      .eq("project_id", project.id)
      .eq("user_id", project.user_id);

    const { error: chapterError } = await supabase
      .from("reader_chapters")
      .insert(
        parseResult.chapters.map((chapter) => ({
          project_id: project.id,
          user_id: project.user_id,
          chapter_number: chapter.chapter_number,
          title: chapter.title,
          original_text: chapter.original_text,
          original_char_count: chapter.original_char_count,
          estimated_tokens: chapter.estimated_tokens,
          chapter_hash: buildChapterHash(chapter),
          source_text_hash: hashText(chapter.original_text),
        }))
      );

    if (chapterError) throw new Error(chapterError.message);

    const { data: updatedProject, error: updateError } = await supabase
      .from("reader_projects")
      .update({
        status: "ready",
        parse_error: null,
        char_count: parseResult.charCount,
        total_chars: parseResult.charCount,
        file_hash:
          project.file_hash ??
          hashText(
            `${project.id}:${project.original_filename}:${parseResult.charCount}`
          ),
        translated_chars: 0,
        chapter_count: parseResult.chapters.length,
        parsed_at: new Date().toISOString(),
      })
      .eq("id", project.id)
      .eq("user_id", project.user_id)
      .select("*")
      .single();

    if (updateError || !updatedProject) {
      throw new Error(updateError?.message ?? "Unable to update parse status.");
    }

    return { project: updatedProject as ReaderProject, parseResult };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to parse reader file.";
    await supabase
      .from("reader_projects")
      .update({ status: "failed", parse_error: message })
      .eq("id", project.id)
      .eq("user_id", project.user_id);
    throw error;
  }
}
