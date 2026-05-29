import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  CREATION_BUCKET,
  CREATION_MEDIA_LIMITS,
  getCreationMediaType,
} from "@/lib/creations/constants";
import { listApprovedCreations } from "@/lib/creations/data";

export async function GET() {
  if (!hasSupabaseConfig()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const creations = await listApprovedCreations({ limit: 24 });
  return NextResponse.json({ creations });
}

export async function POST(request: Request) {
  const auth = await requireUser();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status.configured ? 401 : 503 }
    );
  }

  const form = await request.formData();
  const file = form.get("file");
  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const bookId = String(form.get("bookId") ?? "").trim() || null;
  const tags = String(form.get("tags") ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 8);

  if (!title || title.length > 120) {
    return NextResponse.json(
      { error: "Title is required and must be 120 characters or fewer." },
      { status: 400 }
    );
  }

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Media file is required." },
      { status: 400 }
    );
  }

  const mediaType = getCreationMediaType(file.type);

  if (!mediaType) {
    return NextResponse.json(
      { error: "Unsupported media type." },
      { status: 400 }
    );
  }

  if (file.size > CREATION_MEDIA_LIMITS[mediaType]) {
    return NextResponse.json(
      { error: `${mediaType} file is too large for the MVP upload limit.` },
      { status: 400 }
    );
  }

  const extension =
    file.name
      .split(".")
      .pop()
      ?.replace(/[^a-z0-9]/gi, "") || "bin";
  const mediaPath = `${auth.user.id}/${crypto.randomUUID()}.${extension}`;
  const supabase = await createClient();

  const { error: uploadError } = await supabase.storage
    .from(CREATION_BUCKET)
    .upload(mediaPath, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("creations")
    .insert({
      user_id: auth.user.id,
      book_id: bookId,
      title,
      description,
      media_type: mediaType,
      media_path: mediaPath,
      tags,
      status: "pending",
    })
    .select("id,status")
    .single();

  if (error) {
    await supabase.storage.from(CREATION_BUCKET).remove([mediaPath]);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ creation: data }, { status: 201 });
}
