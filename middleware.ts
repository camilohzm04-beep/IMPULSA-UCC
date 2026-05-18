import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  DEMO_AUTH_COOKIE,
  DEMO_AUTH_COOKIE_FALLBACK,
  parseDemoSession,
} from "@/lib/demo-auth";
import { createMiddlewareSupabaseClient } from "@/lib/supabase/middleware";
import { hasSupabaseEnv, type DatabaseProfile } from "@/lib/supabase/shared";

const AUTH_PAGES = ["/login", "/registro"];
const PROTECTED_PREFIXES = ["/dashboard", "/admin"];

function getSafeNextPath(value: string | null) {
  if (!value) {
    return null;
  }

  if (!value.startsWith("/")) {
    return null;
  }

  if (value.startsWith("/login") || value.startsWith("/registro")) {
    return null;
  }

  return value;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAuthPage = AUTH_PAGES.includes(pathname);
  const isProtectedRoute = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );
  const demoSession = parseDemoSession(
    request.cookies.get(DEMO_AUTH_COOKIE)?.value ??
      request.cookies.get(DEMO_AUTH_COOKIE_FALLBACK)?.value ??
      null
  );

  if (demoSession) {
    if (pathname.startsWith("/admin") && demoSession.role !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      url.search = "";
      return NextResponse.redirect(url);
    }

    if (isAuthPage) {
      const nextPath = getSafeNextPath(request.nextUrl.searchParams.get("next"));
      const url = request.nextUrl.clone();
      url.pathname = nextPath ?? "/dashboard";
      url.search = "";
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  }

  if (!hasSupabaseEnv()) {
    if (isProtectedRoute) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  }

  const { supabase, response } = createMiddlewareSupabaseClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isProtectedRoute && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);

    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/admin") && user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle<Pick<DatabaseProfile, "role">>();

    if (profile?.role !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";

      return NextResponse.redirect(url);
    }
  }

  if (isAuthPage && user) {
    const nextPath = getSafeNextPath(request.nextUrl.searchParams.get("next"));
    const url = request.nextUrl.clone();
    url.pathname = nextPath ?? "/dashboard";
    url.search = "";

    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/login", "/registro"],
};
