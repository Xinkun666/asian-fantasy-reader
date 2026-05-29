import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { parseProjectFromStorage } from "@/lib/reader/projects";

export async function POST(
  _request: Request,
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

  try {
    const result = await parseProjectFromStorage(id, auth.user.id);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to parse project.",
      },
      { status: 400 }
    );
  }
}
