import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, sanitizeRedirectPath } from "@/lib/config";

const PUBLIC_PAGE_PREFIXES = ["/auth", "/policies"];
const PUBLIC_API_PREFIXES = ["/api/auth"];
// Auth entry pages that verified signed-in users should skip automatically
const AUTH_ENTRY_PAGES = ["/auth/login", "/auth/signup", "/auth/verify-otp"];

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_API_PREFIXES.some((p) => pathname.startsWith(p))) return true;
  if (PUBLIC_PAGE_PREFIXES.some((p) => pathname.startsWith(p))) return true;
  return false;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  if (!isSupabaseConfigured()) {
    return supabaseResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Validate authenticated session securely on the server
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search, searchParams } = request.nextUrl;

  // Let API routes handle their own JSON 401/403 responses (keeping refreshed cookies)
  if (pathname.startsWith("/api/")) {
    return supabaseResponse;
  }

  const isAuthenticatedAndVerified = Boolean(user && user.email_confirmed_at);

  // Never leave already-verified authenticated users stuck on login/signup/OTP screens
  if (isAuthenticatedAndVerified && AUTH_ENTRY_PAGES.includes(pathname)) {
    const dest = sanitizeRedirectPath(searchParams.get("next"), "/");
    const targetUrl = new URL(dest.startsWith("/auth") ? "/" : dest, request.url);
    const redirectResponse = NextResponse.redirect(targetUrl);
    // Preserve any refreshed Supabase cookies across redirect
    supabaseResponse.cookies.getAll().forEach((c) => {
      redirectResponse.cookies.set(c);
    });
    return redirectResponse;
  }

  // Mandatory auth gate: unauthenticated or unverified visitors see Login first
  if (!isPublicPath(pathname) && !isAuthenticatedAndVerified) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/auth/login";
    const target = `${pathname}${search}`;
    if (target && target !== "/") {
      loginUrl.searchParams.set("next", target);
    }
    return NextResponse.redirect(loginUrl);
  }

  return supabaseResponse;
}
