import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; charId: string }> }
) {
  const auth = await requireUser();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status.configured ? 401 : 503 }
    );
  }

  const { id, charId } = await params;
  const body = (await request.json().catch(() => ({}))) as {
    name_zh?: string;
    name_en?: string;
    aliases?: string[];
    role?: string;
    description?: string;
  };
  const updates: Record<string, string | string[]> = { source: "user" };

  if (typeof body.name_zh === "string") updates.name_zh = body.name_zh.trim();
  if (typeof body.name_en === "string") updates.name_en = body.name_en.trim();
  if (Array.isArray(body.aliases)) {
    updates.aliases = body.aliases.map((alias) => alias.trim()).filter(Boolean);
  }
  if (typeof body.role === "string") updates.role = body.role.trim();
  if (typeof body.description === "string") {
    updates.description = body.description.trim();
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("project_characters")
    .update(updates)
    .eq("id", charId)
    .eq("project_id", id)
    .eq("user_id", auth.user.id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Character not found." },
      { status: 400 }
    );
  }

  return NextResponse.json({ character: data });
}
