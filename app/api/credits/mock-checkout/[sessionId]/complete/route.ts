import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { completeMockCheckoutSession } from "@/lib/pricing/mock-checkout";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const auth = await requireUser();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status.configured ? 401 : 503 }
    );
  }

  const { sessionId } = await params;

  try {
    const session = await completeMockCheckoutSession({
      sessionId,
      userId: auth.user.id,
    });

    return NextResponse.json({ session });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Mock checkout failed.",
      },
      { status: 400 }
    );
  }
}
