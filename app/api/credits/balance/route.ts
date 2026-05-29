import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { getCreditAccountForCurrentUser } from "@/lib/credits/ledger";
import { getDailyTokenUsage } from "@/lib/credits/usage";

export async function GET() {
  const auth = await requireUser();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status.configured ? 401 : 503 }
    );
  }

  const account = await getCreditAccountForCurrentUser();
  const usage = await getDailyTokenUsage(auth.user.id);

  return NextResponse.json({ account: account.account, usage });
}
