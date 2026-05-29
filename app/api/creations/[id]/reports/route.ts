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
  const body = (await request.json().catch(() => ({}))) as {
    reason?: string;
    details?: string;
  };
  const reason = String(body.reason ?? "").trim();
  const details = String(body.details ?? "").trim();

  if (!reason) {
    return NextResponse.json({ error: "Reason is required." }, { status: 400 });
  }

  if (!(await creationExistsApproved(id))) {
    return NextResponse.json({ error: "Creation not found." }, { status: 404 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("creation_reports")
    .insert({ creation_id: id, user_id: auth.user.id, reason, details })
    .select("id,status")
    .single();

  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  await refreshCreationCounts(id);
  return NextResponse.json({ report: data }, { status: 201 });
}
