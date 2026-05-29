import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { createClient } from "@/lib/supabase/server";
import { ensureInitialCreditsForUser } from "@/lib/credits/ledger";

export async function GET(request: Request) {
  const auth = await requireUser();

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status.configured ? 401 : 503 }
    );
  }

  await ensureInitialCreditsForUser(auth.user.id);

  const url = new URL(request.url);
  const page = Math.max(Number(url.searchParams.get("page") ?? 1), 1);
  const pageSize = Math.min(
    Math.max(Number(url.searchParams.get("pageSize") ?? 20), 1),
    100
  );
  const type = url.searchParams.get("type");
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const supabase = await createClient();
  let query = supabase
    .from("credit_transactions")
    .select("*", { count: "exact" })
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (type) query = query.eq("type", type);

  const { data, count, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    transactions: data ?? [],
    count: count ?? 0,
    page,
    pageSize,
  });
}
