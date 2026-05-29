import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { normalizeBookInput, validateBookInput } from "@/lib/books/data";
import { requireAdmin } from "@/lib/auth/admin";

export async function POST(request: Request) {
  const admin = await requireAdmin();

  if (!admin.ok) {
    return NextResponse.json(
      { error: admin.error },
      { status: admin.status.configured ? 403 : 503 }
    );
  }

  const input = normalizeBookInput(await request.json());
  const errors = validateBookInput(input);

  if (errors.length > 0) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("books")
    .insert(input)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ book: data }, { status: 201 });
}
