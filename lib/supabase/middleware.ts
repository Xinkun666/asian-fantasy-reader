import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isLocale, routing } from "@/i18n/routing";
import { getSupabaseConfig, hasSupabaseConfig } from "./config";

function getLocaleFromPathname(pathname: string) {
  const firstSegment = pathname.split("/")[1];
  return firstSegment && isLocale(firstSegment)
    ? firstSegment
    : routing.defaultLocale;
}

function isAdminPath(pathname: string) {
  return (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    routing.locales.some(
      (locale) =>
        pathname === `/${locale}/admin` ||
        pathname.startsWith(`/${locale}/admin/`)
    )
  );
}

export async function updateSession(
  request: NextRequest,
  response = NextResponse.next({ request })
) {
  const supabaseResponse = response;

  if (!hasSupabaseConfig()) {
    return supabaseResponse;
  }

  const { url, anonKey } = getSupabaseConfig();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Protect admin routes
  if (isAdminPath(request.nextUrl.pathname)) {
    const locale = getLocaleFromPathname(request.nextUrl.pathname);

    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}/login`;
      url.searchParams.set("redirect", request.nextUrl.pathname);
      const redirectResponse = NextResponse.redirect(url);
      supabaseResponse.cookies.getAll().forEach((cookie) => {
        redirectResponse.cookies.set(cookie);
      });
      return redirectResponse;
    }

    const { data: profile } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}`;
      url.searchParams.set("admin", "required");
      const redirectResponse = NextResponse.redirect(url);
      supabaseResponse.cookies.getAll().forEach((cookie) => {
        redirectResponse.cookies.set(cookie);
      });
      return redirectResponse;
    }
  }

  return supabaseResponse;
}
