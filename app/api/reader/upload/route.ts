import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { createClient } from "@/lib/supabase/server";
import { READER_UPLOAD_BUCKET } from "@/lib/reader/constants";
import {
  createParsedProjectFromEpub,
  createParsedProjectFromText,
  makeSafeStorageFileName,
  titleFromFileName,
} from "@/lib/reader/projects";
import {
  validateReaderFileMetadata,
  validateTxtContent,
} from "@/lib/reader/parser";

export async function POST(request: Request) {
  const auth = await requireUser();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status.configured ? 401 : 503 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const requestedTitle = String(formData.get("title") ?? "").trim();

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "TXT or EPUB file is required." },
      { status: 400 }
    );
  }

  const metadataValidation = validateReaderFileMetadata(file.name, file.size);
  if (!metadataValidation.ok || !metadataValidation.fileType) {
    return NextResponse.json(
      { error: metadataValidation.error },
      { status: 400 }
    );
  }

  const fileType = metadataValidation.fileType;
  const buffer = Buffer.from(await file.arrayBuffer());
  const text = fileType === "txt" ? new TextDecoder().decode(buffer) : null;

  if (text !== null) {
    const contentValidation = validateTxtContent(text);
    if (!contentValidation.ok) {
      return NextResponse.json(
        { error: contentValidation.error },
        { status: 400 }
      );
    }
  }

  const supabase = await createClient();
  const storagePath = `${auth.user.id}/${crypto.randomUUID()}/${makeSafeStorageFileName(file.name)}`;
  const { error: uploadError } = await supabase.storage
    .from(READER_UPLOAD_BUCKET)
    .upload(storagePath, buffer, {
      contentType: fileType === "epub" ? "application/epub+zip" : "text/plain",
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 400 });
  }

  try {
    const common = {
      userId: auth.user.id,
      title: requestedTitle || titleFromFileName(file.name),
      originalFilename: file.name,
      fileSize: file.size,
      storagePath,
    };
    const result =
      fileType === "epub"
        ? await createParsedProjectFromEpub({ ...common, buffer })
        : await createParsedProjectFromText({ ...common, text: text ?? "" });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    await supabase.storage.from(READER_UPLOAD_BUCKET).remove([storagePath]);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed." },
      { status: 400 }
    );
  }
}
