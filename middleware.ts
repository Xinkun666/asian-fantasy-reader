import { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { updateSession } from "@/lib/supabase/middleware";
import { routing } from "@/i18n/routing";

const intlMiddleware = createMiddleware(routing);

export async function middleware(request: NextRequest) {
  // Let next-intl handle locale redirects/rewrites first, then preserve that
  // response while Supabase refreshes auth cookies.
  const intlResponse = intlMiddleware(request);
  return updateSession(request, intlResponse);
}

export const config = {
  matcher: [
    // Skip all internal paths
    "/((?!api|_next|_vercel|.*\\..*).*)",
  ],
};
