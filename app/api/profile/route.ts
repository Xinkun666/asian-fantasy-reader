import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/profile";

export async function GET() {
  const profile = await getCurrentProfile();

  if (!profile.configured) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  if (!profile.authenticated) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  return NextResponse.json({ user: profile.user, profile: profile.profile });
}
