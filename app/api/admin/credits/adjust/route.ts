import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { adminAdjustCredits } from "@/lib/credits/ledger";

export async function POST(request: Request) {
  const auth = await requireAdmin();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      {
        status: auth.status.configured
          ? auth.status.authenticated
            ? 403
            : 401
          : 503,
      }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    userId?: string;
    amount?: number;
    description?: string;
  };

  if (!body.userId || !Number.isFinite(Number(body.amount))) {
    return NextResponse.json(
      { error: "userId and numeric amount are required." },
      { status: 400 }
    );
  }

  try {
    const transaction = await adminAdjustCredits({
      userId: body.userId,
      amount: Number(body.amount),
      description: body.description?.trim() || "Admin credit adjustment",
      adminUserId: auth.status.userId ?? "",
      metadata: { source: "admin_adjust_api" },
    });

    return NextResponse.json({ transaction });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Credit adjustment failed.",
      },
      { status: 400 }
    );
  }
}
