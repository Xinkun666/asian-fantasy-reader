import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      {
        status: auth.status.configured
          ? auth.status.authenticated
            ? 403
            : 401
          : 503,
      }
    );
  }

  const { id } = await params;
  const supabase = await createServiceClient();
  const { data, error } = await supabase
    .from("creations")
    .update({
      status: "approved",
      rejection_reason: "",
      approved_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("id,status")
    .single();

  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ creation: data });
}
