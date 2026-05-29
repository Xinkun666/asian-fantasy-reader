import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/user";
import { getAIProviderConfig } from "@/lib/ai-gateway/config";
import { estimateCreditCost } from "@/lib/credits/costs";
import { getCreditAccountForCurrentUser } from "@/lib/credits/ledger";
import { getDailyTokenUsage } from "@/lib/credits/usage";
import { createClient } from "@/lib/supabase/server";
import type { ReaderChapter } from "@/lib/reader/types";

export async function POST(
  request: Request,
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
  const body = (await request.json().catch(() => ({}))) as {
    chapterIds?: string[];
  };
  const chapterIds = [...new Set(body.chapterIds ?? [])].filter(Boolean);

  if (chapterIds.length === 0) {
    return NextResponse.json(
      { error: "chapterIds are required." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reader_chapters")
    .select("*")
    .eq("project_id", id)
    .eq("user_id", auth.user.id)
    .in("id", chapterIds);

  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });

  const chapters = (data ?? []) as ReaderChapter[];
  let provider;
  try {
    provider = getAIProviderConfig();
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "AI provider is not configured.",
      },
      { status: 400 }
    );
  }
  const promptTokens = chapters.reduce(
    (total, chapter) => total + chapter.estimated_tokens + 400,
    0
  );
  const completionTokens = Math.ceil(
    chapters.reduce((total, chapter) => total + chapter.estimated_tokens, 0) *
      0.55
  );
  const estimate = estimateCreditCost({
    provider: provider.name,
    model: provider.defaultModel,
    promptTokens,
    completionTokens,
  });
  const account = await getCreditAccountForCurrentUser();
  const usage = await getDailyTokenUsage(auth.user.id);

  return NextResponse.json({
    estimate,
    balance: account.account?.creditBalance ?? 0,
    usage,
    canAfford: (account.account?.creditBalance ?? 0) >= estimate.creditCost,
    withinDailyLimit:
      usage.usedTokens + estimate.totalTokens <= usage.dailyTokenLimit,
  });
}
