import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, sanitizeRedirectPath } from "@/lib/config";

// Routes that strictly require a verified authenticated Supabase session
const PROTECTED_PAGE_PREFIXES = ["/account", "/checkout", "/orders", "/admin"];
// Auth entry pages that already-verified signed-in users should skip
const AUTH_ENTRY_PAGES = ["/auth/login", "/auth/signup", "/auth/verify-otp"];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PAGE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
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

  // Refresh & validate session on the server
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search, searchParams } = request.nextUrl;

  // Let API routes handle their own JSON 401/403 responses (preserving refreshed cookies)
  if (pathname.startsWith("/api/")) {
    return supabaseResponse;
  }

  const isAuthenticatedAndVerified = Boolean(user && user.email_confirmed_at);

  // Redirect already-verified users off login/signup/OTP screens
  if (isAuthenticatedAndVerified && AUTH_ENTRY_PAGES.includes(pathname)) {
    const dest = sanitizeRedirectPath(searchParams.get("next"), "/");
    const targetUrl = new URL(dest.startsWith("/auth") ? "/" : dest, request.url);
    const redirectResponse = NextResponse.redirect(targetUrl);
    supabaseResponse.cookies.getAll().forEach((c) => {
      redirectResponse.cookies.set(c);
    });
    return redirectResponse;
  }

  // Guests can browse all public storefront pages freely; only protect account/checkout/orders/admin
  if (isProtectedPath(pathname) && !isAuthenticatedAndVerified) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/auth/login";
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return supabaseResponse;
}
