import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { translateChaptersForUser } from "@/lib/reader/translation";

export async function POST(request: Request) {
  const auth = await requireUser();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status.configured ? 401 : 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    chapterIds?: string[];
    chapterId?: string;
  };
  const chapterIds =
    body.chapterIds ?? (body.chapterId ? [body.chapterId] : []);

  try {
    const results = await translateChaptersForUser({
      userId: auth.user.id,
      chapterIds,
    });

    return NextResponse.json({ results });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Translation failed.";
    const friendly =
      message === "INSUFFICIENT_CREDITS"
        ? "Insufficient credits. Ask an admin to add credits before translating."
        : message === "DAILY_TOKEN_LIMIT_EXCEEDED"
          ? "Daily token limit exceeded. Try again tomorrow."
          : message;
    return NextResponse.json({ error: friendly }, { status: 400 });
  }
}
