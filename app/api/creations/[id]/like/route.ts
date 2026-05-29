import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { createClient } from "@/lib/supabase/server";
import {
  creationExistsApproved,
  refreshCreationCounts,
} from "@/lib/creations/data";

export async function POST(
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
  if (!(await creationExistsApproved(id))) {
    return NextResponse.json({ error: "Creation not found." }, { status: 404 });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("creation_likes")
    .upsert(
      { creation_id: id, user_id: auth.user.id },
      { onConflict: "creation_id,user_id" }
    );

  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  await refreshCreationCounts(id);
  return NextResponse.json({ ok: true });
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
  const { error } = await supabase
    .from("creation_likes")
    .delete()
    .eq("creation_id", id)
    .eq("user_id", auth.user.id);

  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  await refreshCreationCounts(id);
  return NextResponse.json({ ok: true });
}
