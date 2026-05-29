import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import {
  createParsedProjectFromText,
  titleFromFileName,
} from "@/lib/reader/projects";
import { getReaderProjectsForCurrentUser } from "@/lib/reader/data";

export async function GET() {
  const auth = await requireUser();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status.configured ? 401 : 503 }
    );
  }

  const data = await getReaderProjectsForCurrentUser();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const auth = await requireUser();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status.configured ? 401 : 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    title?: string;
    originalFilename?: string;
    content?: string;
  };

  if (!body.content) {
    return NextResponse.json(
      { error: "content is required when creating a reader project via JSON." },
      { status: 400 }
    );
  }

  const originalFilename = body.originalFilename ?? "inline-project.txt";

  try {
    const result = await createParsedProjectFromText({
      userId: auth.user.id,
      title: body.title?.trim() || titleFromFileName(originalFilename),
      originalFilename,
      text: body.content,
      fileSize: Buffer.byteLength(body.content, "utf8"),
      storagePath: null,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to create project.",
      },
      { status: 400 }
    );
  }
}
