import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; termId: string }> }
) {
  const auth = await requireUser();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status.configured ? 401 : 503 }
    );
  }

  const { id, termId } = await params;
  const body = (await request.json().catch(() => ({}))) as {
    term_zh?: string;
    term_en?: string;
    explanation?: string;
    is_locked?: boolean;
    source_priority?: number;
  };
  const updates: Record<string, string | number | boolean> = {
    updated_by_user: true,
    source: "user",
  };

  if (typeof body.term_zh === "string") updates.term_zh = body.term_zh.trim();
  if (typeof body.term_en === "string") updates.term_en = body.term_en.trim();
  if (typeof body.explanation === "string") {
    updates.explanation = body.explanation.trim();
  }
  if (typeof body.is_locked === "boolean") updates.is_locked = body.is_locked;
  if (typeof body.source_priority === "number") {
    updates.source_priority = Math.min(Math.max(body.source_priority, 0), 100);
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("project_glossary_terms")
    .update(updates)
    .eq("id", termId)
    .eq("project_id", id)
    .eq("user_id", auth.user.id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Glossary term not found." },
      { status: 400 }
    );
  }

  await supabase.rpc("increment_project_glossary_version", {
    p_project_id: id,
  });

  return NextResponse.json({ term: data });
}
