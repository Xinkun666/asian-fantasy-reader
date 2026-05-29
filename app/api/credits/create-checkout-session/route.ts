import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { createMockCheckoutSession } from "@/lib/pricing/mock-checkout";

export async function POST(request: Request) {
  const auth = await requireUser();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status.configured ? 401 : 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    packageId?: string;
  };

  if (!body.packageId) {
    return NextResponse.json(
      { error: "packageId is required." },
      { status: 400 }
    );
  }

  try {
    const session = await createMockCheckoutSession({
      userId: auth.user.id,
      packageId: body.packageId,
    });

    return NextResponse.json({
      session,
      checkoutUrl: `/pricing/checkout/${session.id}`,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to create checkout session.",
      },
      { status: 400 }
    );
  }
}
