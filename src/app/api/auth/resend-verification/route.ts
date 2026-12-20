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
 * POST /api/auth/resend-verification
 * Uses Supabase Auth's native resend({ type: "signup" }) to send a fresh
 * 6-digit OTP via Resend Custom SMTP (NO confirmation link / NO emailRedirectTo).
 */
export async function POST(req: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase Authentication is not configured yet." },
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

    const limit = checkOtpSendLimit(email, ip);
    if (!limit.allowed) {
      const wait = limit.retryAfterSeconds ?? OTP_RESEND_COOLDOWN_SECONDS;
      return NextResponse.json(
        {
          error: `Please wait ${wait} seconds before requesting another OTP code.`,
          retryAfterSeconds: wait,
        },
        { status: 429, headers: { "Retry-After": String(wait) } }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Auth service unavailable." }, { status: 503 });
    }

    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
    });

    if (error) {
      const rawMessage = error.message || "Could not resend verification OTP.";
      const msg = rawMessage.toLowerCase();
      if (msg.includes("already confirmed") || msg.includes("already verified")) {
        return NextResponse.json(
          { error: "This email is already verified. Please sign in with your password or OTP." },
          { status: 400 }
        );
      }
      if (msg.includes("rate limit") || error.status === 429) {
        return NextResponse.json(
          {
            error: `${rawMessage} — Please wait a minute and retry.`,
            retryAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
          },
          { status: 429 }
        );
      }
      if (msg.includes("error sending")) {
        return NextResponse.json(
          {
            error: `${rawMessage} — Check your Brevo SMTP sender verification, credentials, and quota inside Supabase Dashboard → Auth → SMTP Settings.`,
          },
          { status: 502 }
        );
      }
      return NextResponse.json({ error: rawMessage }, { status: 400 });
    }

    recordOtpSend(email, ip);

    return NextResponse.json({
      ok: true,
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      message: "A fresh 6-digit verification code has been sent to your email.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to resend verification OTP right now." },
      { status: 500 }
    );
  }
}
