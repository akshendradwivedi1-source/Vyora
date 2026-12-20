import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import {
  getOtpLength,
  isOwnerAdminEmail,
  isSupabaseConfigured,
  sanitizeRedirectPath,
} from "@/lib/config";
import { otpVerifySchema } from "@/lib/validation";
import {
  checkOtpVerifyLock,
  clearOtpVerifyFailures,
  recordOtpVerifyFailure,
} from "@/lib/auth/otpGuard";

type PendingCookie = { name: string; value: string; options: CookieOptions };

/**
 * POST /api/auth/otp/verify
 * Verifies the email OTP using Supabase Auth's native verifyOtp():
 *   - type: "signup" for new account verification
 *   - type: "email" for existing-user OTP login
 *
 * Critically: captures every cookie set by @supabase/ssr and attaches them
 * explicitly onto the returned NextResponse so browsers immediately persist
 * the authenticated Supabase session across middleware and SSR pages.
 */
export async function POST(req: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase Authentication is not configured yet. Add your Supabase keys to .env.local.",
        },
        { status: 503 }
      );
    }

    const expectedLength = getOtpLength();
    const body = await req.json();
    const parsed = otpVerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: `Please enter the complete ${expectedLength}-digit verification code.` },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const token = parsed.data.token.trim();
    const purpose = parsed.data.purpose === "signup" ? "signup" : "email";
    const requestedNext = sanitizeRedirectPath(parsed.data.next, "/");

    if (token.length !== expectedLength) {
      return NextResponse.json(
        {
          error: `Please enter all ${expectedLength} digits from your email verification code.`,
        },
        { status: 400 }
      );
    }

    // Brute-force lockout (max 5 failed attempts / 10 min)
    const lock = checkOtpVerifyLock(email);
    if (lock.locked) {
      return NextResponse.json(
        {
          error: `Too many invalid attempts. Please wait ${Math.ceil(
            lock.retryAfterSeconds / 60
          )} minute(s) or click Resend OTP for a fresh code.`,
          locked: true,
          remainingAttempts: 0,
          retryAfterSeconds: lock.retryAfterSeconds,
        },
        { status: 429, headers: { "Retry-After": String(lock.retryAfterSeconds) } }
      );
    }

    // Capture every Supabase auth cookie to write explicitly onto NextResponse
    const pendingCookies: PendingCookie[] = [];
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return req.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              pendingCookies.push({ name, value, options });
            });
          },
        },
      }
    );

    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: purpose,
    });

    if (error || !data.user) {
      const fail = recordOtpVerifyFailure(email);
      const rawMsg = (error?.message || "").toLowerCase();
      const isAmbiguous = rawMsg.includes("expired") && rawMsg.includes("invalid");
      const isStrictlyExpired = rawMsg.includes("expired") && !isAmbiguous;

      const friendly = fail.locked
        ? `Too many failed attempts. Please wait ${Math.ceil(
            fail.retryAfterSeconds / 60
          )} minute(s) or request a fresh code.`
        : isStrictlyExpired
        ? `This OTP has expired. Please click Resend OTP for a new ${expectedLength}-digit code. (${fail.remainingAttempts} attempt(s) left)`
        : isAmbiguous
        ? `Invalid, expired, or already-used code. Please double-check all ${expectedLength} digits from your latest email. (${fail.remainingAttempts} attempt(s) left)`
        : `Incorrect ${expectedLength}-digit OTP code. Please try again. (${fail.remainingAttempts} attempt(s) left)`;

      return NextResponse.json(
        {
          error: friendly,
          expired: isStrictlyExpired,
          locked: fail.locked,
          remainingAttempts: fail.remainingAttempts,
        },
        { status: fail.locked ? 429 : 401 }
      );
    }

    // Strictly validate that Supabase returned a genuine authenticated session
    if (!data.session) {
      return NextResponse.json(
        {
          error:
            "OTP verified, but Supabase did not create an active session. Please sign in with your email and password.",
        },
        { status: 500 }
      );
    }

    clearOtpVerifyFailures(email);

    const verifiedUser = data.user;
    const isOwner = isOwnerAdminEmail(verifiedUser.email);
    let profileRole: string | null = null;
    let profileName: string | null = null;

    // Non-fatal profile lookup (never stalls verification if profiles table isn't migrated yet)
    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, full_name")
        .eq("id", verifiedUser.id)
        .maybeSingle();
      profileRole = profile?.role ?? null;
      profileName = profile?.full_name ?? null;
    } catch {
      profileRole = null;
    }

    const isAdmin =
      Boolean(verifiedUser.email_confirmed_at) &&
      isOwner &&
      profileRole === "admin";

    let redirectTo = requestedNext;
    if (requestedNext.startsWith("/admin") && !isAdmin) {
      redirectTo = "/account";
    } else if (requestedNext === "/account" && isAdmin) {
      redirectTo = "/admin";
    } else if (requestedNext.startsWith("/auth")) {
      redirectTo = "/";
    }

    const response = NextResponse.json({
      ok: true,
      sessionValid: true,
      user: {
        id: verifiedUser.id,
        email: verifiedUser.email,
        emailVerified: Boolean(verifiedUser.email_confirmed_at),
        fullName: profileName ?? verifiedUser.user_metadata?.full_name ?? "",
        role: isAdmin ? "admin" : "customer",
      },
      redirectTo,
      message: "Verification successful! Redirecting to VYORA...",
    });

    // Attach EVERY Supabase SSR session cookie directly onto the HTTP response
    pendingCookies.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, options);
    });

    return response;
  } catch (err) {
    console.error("[VYORA OTP VERIFY]", err);
    return NextResponse.json(
      { error: "Unable to verify OTP right now. Please try again." },
      { status: 500 }
    );
  }
}
