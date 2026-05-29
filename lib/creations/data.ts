import { hasSupabaseConfig } from "@/lib/supabase/config";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { CREATION_BUCKET } from "./constants";
import type {
  CreationComment,
  CreationRecord,
  CreationWithMedia,
} from "./types";

export async function createSignedCreationUrl(path: string) {
  const supabase = await createServiceClient();
  const { data } = await supabase.storage
    .from(CREATION_BUCKET)
    .createSignedUrl(path, 60 * 60);
  return data?.signedUrl ?? null;
}

export async function attachCreationMediaUrl<T extends CreationRecord>(
  creation: T
): Promise<T & { mediaUrl: string | null }> {
  return {
    ...creation,
    mediaUrl: await createSignedCreationUrl(creation.media_path),
  };
}

export async function listApprovedCreations({
  limit = 12,
  bookId,
}: {
  limit?: number;
  bookId?: string | null;
} = {}): Promise<CreationWithMedia[]> {
  if (!hasSupabaseConfig()) return [];

  try {
    const supabase = await createServiceClient();
    let query = supabase
      .from("creations")
      .select("*, books(slug,title_en,title_zh)")
      .eq("status", "approved")
      .order("like_count", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(limit);

    if (bookId) query = query.eq("book_id", bookId);

    const { data, error } = await query;
    if (error) throw error;

    return Promise.all(
      ((data ?? []) as CreationRecord[]).map((creation) =>
        attachCreationMediaUrl(creation)
      )
    );
  } catch {
    return [];
  }
}

export async function getApprovedCreation(id: string) {
  if (!hasSupabaseConfig()) return null;

  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from("creations")
      .select("*, books(slug,title_en,title_zh)")
      .eq("id", id)
      .eq("status", "approved")
      .maybeSingle();

    if (error || !data) return null;
    return attachCreationMediaUrl(data as CreationRecord);
  } catch {
    return null;
  }
}

export async function listCreationComments(creationId: string) {
  if (!hasSupabaseConfig()) return [];

  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from("creation_comments")
      .select("*")
      .eq("creation_id", creationId)
      .eq("status", "visible")
      .order("created_at", { ascending: true })
      .limit(100);

    if (error) throw error;
    return (data ?? []) as CreationComment[];
  } catch {
    return [];
  }
}

export async function listAdminCreations() {
  if (!hasSupabaseConfig()) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("creations")
    .select("*, books(slug,title_en,title_zh)")
    .order("created_at", { ascending: false })
    .limit(100);

  return Promise.all(
    ((data ?? []) as CreationRecord[]).map((creation) =>
      attachCreationMediaUrl(creation)
    )
  );
}

export async function refreshCreationCounts(creationId: string) {
  const supabase = await createServiceClient();
  const [{ count: likes }, { count: comments }, { count: reports }] =
    await Promise.all([
      supabase
        .from("creation_likes")
        .select("id", { count: "exact", head: true })
        .eq("creation_id", creationId),
      supabase
        .from("creation_comments")
        .select("id", { count: "exact", head: true })
        .eq("creation_id", creationId)
        .eq("status", "visible"),
      supabase
        .from("creation_reports")
        .select("id", { count: "exact", head: true })
        .eq("creation_id", creationId),
    ]);

  await supabase
    .from("creations")
    .update({
      like_count: likes ?? 0,
      comment_count: comments ?? 0,
      report_count: reports ?? 0,
    })
    .eq("id", creationId);
}

export async function creationExistsApproved(creationId: string) {
  const supabase = await createServiceClient();
  const { data } = await supabase
    .from("creations")
    .select("id")
    .eq("id", creationId)
    .eq("status", "approved")
    .maybeSingle();
  return Boolean(data);
}
