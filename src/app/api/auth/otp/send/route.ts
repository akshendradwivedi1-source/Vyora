import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/config";
import { otpSendSchema } from "@/lib/validation";
import {
  checkOtpSendLimit,
  extractClientIp,
  OTP_RESEND_COOLDOWN_SECONDS,
  recordOtpSend,
} from "@/lib/auth/otpGuard";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * POST /api/auth/otp/send
 * Uses Supabase Auth's native signInWithOtp() (no second/custom OTP generator).
 * Email delivery is handled by Resend configured as Supabase Custom SMTP.
 */
export async function POST(req: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase Authentication is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
        },
        { status: 503 }
      );
    }

    const body = await req.json();
    const parsed = otpSendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const ip = extractClientIp(req.headers);

    // Server-side 60s resend cooldown + rate limiting
    const limit = checkOtpSendLimit(email, ip);
    if (!limit.allowed) {
      const wait = limit.retryAfterSeconds ?? OTP_RESEND_COOLDOWN_SECONDS;
      const msg =
        limit.reason === "cooldown"
          ? `Please wait ${wait} seconds before requesting another OTP.`
          : limit.reason === "ip_rate"
          ? `Too many OTP requests from this network. Please try again in ${Math.ceil(wait / 60)} minute(s).`
          : `Too many OTP requests for this email. Please try again in ${Math.ceil(wait / 60)} minute(s).`;

      return NextResponse.json(
        { error: msg, retryAfterSeconds: wait, reason: limit.reason },
        { status: 429, headers: { "Retry-After": String(wait) } }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Authentication service is temporarily unavailable." },
        { status: 503 }
      );
    }

    // Native Supabase OTP generation & delivery via Resend Custom SMTP (no magic link)
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false,
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("signups not allowed") || msg.includes("user not found")) {
        return NextResponse.json(
          {
            error:
              "No registered account was found for this email. Please create an account first.",
          },
          { status: 404 }
        );
      }
      if (msg.includes("rate limit") || error.status === 429) {
        return NextResponse.json(
          {
            error:
              "Email rate limit reached. Ensure Resend Custom SMTP is configured in Supabase Auth → SMTP Settings, then wait a minute and retry.",
            retryAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
          },
          { status: 429 }
        );
      }
      if (msg.includes("otp") && msg.includes("disabled")) {
        return NextResponse.json(
          {
            error:
              "Email OTP is disabled in Supabase. Enable Email provider in Supabase Auth dashboard.",
          },
          { status: 503 }
        );
      }
      if (msg.includes("error sending")) {
        return NextResponse.json(
          {
            error: `${error.message} — Check your Brevo SMTP sender verification, credentials, and quota inside Supabase Dashboard → Auth → SMTP Settings.`,
          },
          { status: 502 }
        );
      }
      return NextResponse.json(
        { error: error.message || "Unable to send OTP right now." },
        { status: 400 }
      );
    }

    recordOtpSend(email, ip);

    return NextResponse.json({
      ok: true,
      email,
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      message: "A 6-digit verification code has been sent to your email.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process OTP request right now." },
      { status: 500 }
    );
  }
}
