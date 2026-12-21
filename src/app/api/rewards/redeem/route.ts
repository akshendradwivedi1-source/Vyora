import { NextRequest, NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { generateCouponCode } from "@/lib/rewards/engine";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const session = await checkServerSession();
  if (!session.authenticated || !session.userId || !session.emailVerified) {
    return NextResponse.json(
      { error: "Please sign in with a verified account to redeem rewards." },
      { status: 401 }
    );
  }

  const body = await req.json();
  const rewardId = String(body.rewardId || "").trim();
  if (!rewardId) {
    return NextResponse.json({ error: "Reward ID is required." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Rewards service unavailable." }, { status: 503 });
  }

  const couponCode = generateCouponCode();
  const { data, error } = await admin.rpc("redeem_reward_atomic", {
    p_user_id: session.userId,
    p_reward_id: rewardId,
    p_coupon_code: couponCode,
  });

  if (error || !data?.ok) {
    return NextResponse.json(
      { error: data?.error || error?.message || "Could not redeem reward." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    couponCode: data.coupon_code,
    availablePoints: data.available_points,
    redemptionId: data.redemption_id,
  });
}
