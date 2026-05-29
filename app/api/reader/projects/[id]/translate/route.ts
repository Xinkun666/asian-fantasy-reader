import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { translateProjectBatchForUser } from "@/lib/reader/translation";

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
    chapterIds?: string[];
    startChapter?: number;
    endChapter?: number;
  };

  try {
    const result = await translateProjectBatchForUser({
      userId: auth.user.id,
      projectId: id,
      chapterIds: body.chapterIds,
      startChapter: body.startChapter,
      endChapter: body.endChapter,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Translation failed.";
    const friendly =
      message === "INSUFFICIENT_CREDITS"
        ? "Insufficient credits. Ask an admin to add credits before starting this batch."
        : message === "DAILY_TOKEN_LIMIT_EXCEEDED"
          ? "Daily token limit exceeded. Try again tomorrow or ask an admin to raise your limit."
          : message;
    return NextResponse.json({ error: friendly }, { status: 400 });
  }
}
