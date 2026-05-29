import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireUser();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status.configured ? 401 : 503 }
    );
  }

  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("project_characters")
    .select("*")
    .eq("project_id", id)
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ characters: data ?? [] });
}
