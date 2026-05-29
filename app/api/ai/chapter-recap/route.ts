import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { generateChapterRecapForChapter } from "@/lib/reader/translation";

export async function POST(request: Request) {
  const auth = await requireUser();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status.configured ? 401 : 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    chapterId?: string;
  };

  if (!body.chapterId) {
    return NextResponse.json(
      { error: "chapterId is required." },
      { status: 400 }
    );
  }

  try {
    const result = await generateChapterRecapForChapter({
      userId: auth.user.id,
      chapterId: body.chapterId,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Chapter recap failed.",
      },
      { status: 400 }
    );
  }
}
