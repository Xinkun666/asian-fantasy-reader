import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { getCostDashboardData } from "@/lib/credits/admin";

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

  const data = await getCostDashboardData();
  return NextResponse.json({ byProject: data.byProject });
}
