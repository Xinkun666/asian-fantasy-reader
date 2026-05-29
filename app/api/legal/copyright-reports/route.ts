import { NextResponse } from "next/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!hasSupabaseConfig()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;
  const report = {
    reporter_name: String(body.reporterName ?? "").trim(),
    reporter_email: String(body.reporterEmail ?? "").trim(),
    rights_holder: String(body.rightsHolder ?? "").trim(),
    work_title: String(body.workTitle ?? "").trim(),
    infringing_url: String(body.infringingUrl ?? "").trim(),
    description: String(body.description ?? "").trim(),
    good_faith: body.goodFaith === true,
  };

  if (
    !report.reporter_name ||
    !report.reporter_email ||
    !report.rights_holder ||
    !report.work_title ||
    !report.infringing_url ||
    !report.description ||
    !report.good_faith
  ) {
    return NextResponse.json(
      { error: "All fields and the good-faith confirmation are required." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("copyright_reports")
    .insert(report)
    .select("id,status,created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ report: data }, { status: 201 });
}
