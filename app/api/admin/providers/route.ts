import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { getPublicAIProviderSummaries } from "@/lib/ai-gateway/config";

export async function GET() {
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

  return NextResponse.json({ providers: getPublicAIProviderSummaries() });
}
