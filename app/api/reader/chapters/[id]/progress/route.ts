import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { updateReadingProgress } from "@/lib/reader/progress";

export async function PUT(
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
    progress?: number;
    readingProgress?: number;
    scrollPercent?: number;
  };
  const progress = Number(
    body.progress ?? body.readingProgress ?? body.scrollPercent ?? 0
  );

  if (!Number.isFinite(progress)) {
    return NextResponse.json({ error: "Invalid progress." }, { status: 400 });
  }

  try {
    const result = await updateReadingProgress({
      userId: auth.user.id,
      chapterId: id,
      progress,
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Progress update failed.",
      },
      { status: 400 }
    );
  }
}
