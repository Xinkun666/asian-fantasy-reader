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
  const { data: project } = await supabase
    .from("reader_projects")
    .select("id")
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (!project) {
    return NextResponse.json(
      { error: "Reader project not found." },
      { status: 404 }
    );
  }

  const [{ data: terms, error }, { data: globalTerms }] = await Promise.all([
    supabase
      .from("project_glossary_terms")
      .select("*")
      .eq("project_id", id)
      .eq("user_id", auth.user.id)
      .order("is_locked", { ascending: false })
      .order("source_priority", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("book_glossary_terms")
      .select("*")
      .order("priority", { ascending: true })
      .limit(100),
  ]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    terms: terms ?? [],
    globalTerms: globalTerms ?? [],
  });
}
