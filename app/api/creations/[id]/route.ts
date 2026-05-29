import { NextResponse } from "next/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import {
  getApprovedCreation,
  listCreationComments,
} from "@/lib/creations/data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!hasSupabaseConfig()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const { id } = await params;
  const creation = await getApprovedCreation(id);

  if (!creation) {
    return NextResponse.json({ error: "Creation not found." }, { status: 404 });
  }

  const comments = await listCreationComments(id);
  return NextResponse.json({ creation, comments });
}
