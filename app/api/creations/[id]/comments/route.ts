import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { createClient } from "@/lib/supabase/server";
import {
  creationExistsApproved,
  refreshCreationCounts,
} from "@/lib/creations/data";

export async function POST(
  request: Request,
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
  const body = (await request.json().catch(() => ({}))) as { body?: string };
  const text = String(body.body ?? "").trim();

  if (!text || text.length > 1200) {
    return NextResponse.json(
      { error: "Comment must be between 1 and 1200 characters." },
      { status: 400 }
    );
  }

  if (!(await creationExistsApproved(id))) {
    return NextResponse.json({ error: "Creation not found." }, { status: 404 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("creation_comments")
    .insert({ creation_id: id, user_id: auth.user.id, body: text })
    .select("*")
    .single();

  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  await refreshCreationCounts(id);
  return NextResponse.json({ comment: data }, { status: 201 });
}
