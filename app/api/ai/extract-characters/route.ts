import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { extractCharactersForProject } from "@/lib/reader/translation";

export async function POST(request: Request) {
  const auth = await requireUser();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status.configured ? 401 : 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    projectId?: string;
  };

  if (!body.projectId) {
    return NextResponse.json(
      { error: "projectId is required." },
      { status: 400 }
    );
  }

  try {
    const result = await extractCharactersForProject({
      userId: auth.user.id,
      projectId: body.projectId,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Character extraction failed.",
      },
      { status: 400 }
    );
  }
}
