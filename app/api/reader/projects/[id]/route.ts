import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { createClient } from "@/lib/supabase/server";
import { READER_UPLOAD_BUCKET } from "@/lib/reader/constants";
import { getReaderProjectDetails } from "@/lib/reader/data";
import type { ReaderProject } from "@/lib/reader/types";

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
  const details = await getReaderProjectDetails(id);

  if (!details) {
    return NextResponse.json(
      { error: "Reader project not found." },
      { status: 404 }
    );
  }

  return NextResponse.json(details);
}

export async function DELETE(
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
    .select("*")
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (!project) {
    return NextResponse.json(
      { error: "Reader project not found." },
      { status: 404 }
    );
  }

  const readerProject = project as ReaderProject;

  if (readerProject.storage_path) {
    await supabase.storage
      .from(READER_UPLOAD_BUCKET)
      .remove([readerProject.storage_path]);
  }

  const { error } = await supabase
    .from("reader_projects")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
