import { createClient } from "@/lib/supabase/server";
import type { ReaderChapter } from "./types";

export async function updateReadingProgress({
  userId,
  chapterId,
  progress,
}: {
  userId: string;
  chapterId: string;
  progress: number;
}) {
  const safeProgress = Math.min(Math.max(progress, 0), 100);
  const supabase = await createClient();
  const { data: chapter, error } = await supabase
    .from("reader_chapters")
    .select("*")
    .eq("id", chapterId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !chapter) {
    throw new Error(error?.message ?? "Chapter not found.");
  }

  const readerChapter = chapter as ReaderChapter;
  const now = new Date().toISOString();

  const [{ error: chapterError }, { error: projectError }] = await Promise.all([
    supabase
      .from("reader_chapters")
      .update({ reading_progress: safeProgress, last_read_at: now })
      .eq("id", chapterId)
      .eq("user_id", userId),
    supabase
      .from("reader_projects")
      .update({
        last_read_chapter_id: chapterId,
        last_read_position: safeProgress,
        last_read_at: now,
      })
      .eq("id", readerChapter.project_id)
      .eq("user_id", userId),
  ]);

  if (chapterError || projectError) {
    throw new Error(
      chapterError?.message ??
        projectError?.message ??
        "Progress update failed."
    );
  }

  return { progress: safeProgress };
}
