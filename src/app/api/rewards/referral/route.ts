import { NextRequest, NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const session = await checkServerSession();
  if (!session.authenticated || !session.userId || !session.emailVerified) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const body = await req.json();
  const code = String(body.referralCode || "").trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: "Referral code is required." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Referral service unavailable." }, { status: 503 });
  }

  const { data: owner } = await admin
    .from("referral_codes")
    .select("user_id, code")
    .eq("code", code)
    .maybeSingle();

  if (!owner) {
    return NextResponse.json({ error: "Invalid referral code." }, { status: 404 });
  }

  if (owner.user_id === session.userId) {
    return NextResponse.json(
      { error: "Self-referrals are not permitted." },
      { status: 400 }
    );
  }

  const { data: existing } = await admin
    .from("referral_events")
    .select("id")
    .eq("referred_user_id", session.userId)
    .maybeSingle();

  if (existing) {
    return NextResponse.json(
      { error: "A referral code has already been applied to your account." },
      { status: 409 }
    );
  }

  const { error } = await admin.from("referral_events").insert({
    referrer_user_id: owner.user_id,
    referred_user_id: session.userId,
    referral_code: owner.code,
    status: "pending",
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    message: "Referral linked! Your friend earns bonus points after your first paid order.",
  });
}
