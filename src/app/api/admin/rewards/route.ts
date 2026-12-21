import { NextRequest, NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET() {
  const session = await checkServerSession();
  if (!session.isAdmin) {
    return NextResponse.json(
      { error: "Authorized owner admin access required." },
      { status: session.authenticated ? 403 : 401 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Service role unavailable." }, { status: 503 });
  }

  const [
    { data: accounts, error },
    { data: profiles },
    { data: transactions },
    { data: rules },
    { data: tiers },
    { data: catalogue },
    { data: redemptions },
    { data: campaigns },
  ] = await Promise.all([
    admin.from("reward_accounts").select("*").order("lifetime_points", { ascending: false }),
    admin.from("profiles").select("id, email, full_name"),
    admin.from("reward_transactions").select("*").order("created_at", { ascending: false }).limit(100),
    admin.from("reward_rules").select("*").order("id"),
    admin.from("reward_tiers").select("*").order("sort_order"),
    admin.from("reward_catalogue").select("*").order("points_required"),
    admin.from("reward_redemptions").select("*").order("created_at", { ascending: false }).limit(100),
    admin.from("reward_campaigns").select("*").order("created_at", { ascending: false }),
  ]);

  if (error) {
    return NextResponse.json({
      schemaPending: true,
      message: "Run supabase/migrations/20261221_rewards.sql in Supabase SQL Editor.",
    });
  }

  const profileMap = new Map(
    (profiles ?? []).map((p) => [p.id, { email: p.email, name: p.full_name || p.email }])
  );

  const enrichedAccounts = (accounts ?? []).map((a) => ({
    userId: a.user_id,
    email: profileMap.get(a.user_id)?.email || a.user_id,
    name: profileMap.get(a.user_id)?.name || "Customer",
    availablePoints: a.available_points,
    lifetimePoints: a.lifetime_points,
    redeemedPoints: a.redeemed_points,
    tierId: a.tier_id,
    isSuspended: Boolean(a.is_suspended),
    suspensionReason: a.suspension_reason,
  }));

  const totalOutstanding = enrichedAccounts.reduce((s, a) => s + a.availablePoints, 0);
  const totalIssued = enrichedAccounts.reduce((s, a) => s + a.lifetimePoints, 0);
  const totalRedeemed = enrichedAccounts.reduce((s, a) => s + a.redeemedPoints, 0);

  return NextResponse.json({
    schemaPending: false,
    analytics: {
      totalAccounts: enrichedAccounts.length,
      totalOutstanding,
      totalIssued,
      totalRedeemed,
      totalRedemptions: (redemptions ?? []).length,
    },
    accounts: enrichedAccounts,
    transactions: (transactions ?? []).map((tx) => ({
      ...tx,
      email: profileMap.get(tx.user_id)?.email || tx.user_id,
    })),
    rules: rules ?? [],
    tiers: tiers ?? [],
    catalogue: catalogue ?? [],
    redemptions: redemptions ?? [],
    campaigns: campaigns ?? [],
  });
}

export async function POST(req: NextRequest) {
  const session = await checkServerSession();
  if (!session.isAdmin || !session.userId) {
    return NextResponse.json(
      { error: "Authorized owner admin access required." },
      { status: session.authenticated ? 403 : 401 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Service unavailable." }, { status: 503 });

  const body = await req.json();
  const action = String(body.action || "");

  if (action === "adjust_points") {
    const userId = String(body.userId || "");
    const delta = Number(body.pointsDelta || 0);
    const reason = String(body.reason || "").trim();
    if (!userId || !delta || reason.length < 3) {
      return NextResponse.json(
        { error: "User, non-zero points delta, and a mandatory reason are required." },
        { status: 400 }
      );
    }

    const { data, error } = await admin.rpc("credit_reward_points", {
      p_user_id: userId,
      p_points_delta: Math.trunc(delta),
      p_tx_type: "adjust",
      p_description: `Admin adjustment: ${reason}`,
      p_created_by: session.userId,
      p_metadata: { reason, adminEmail: session.email },
    });

    if (error || !data?.ok) {
      return NextResponse.json({ error: error?.message || "Adjustment failed." }, { status: 400 });
    }
    return NextResponse.json({ ok: true, result: data });
  }

  if (action === "create_reward") {
    const { data, error } = await admin
      .from("reward_catalogue")
      .insert({
        title: String(body.title || "").trim(),
        description: String(body.description || "").trim(),
        points_required: Math.max(10, Number(body.pointsRequired || 500)),
        reward_type: body.rewardType || "flat_discount",
        discount_value: Math.max(0, Number(body.discountValue || 0)),
        min_order_inr: Math.max(0, Number(body.minOrderInr || 0)),
        expiry_days: Math.max(1, Number(body.expiryDays || 30)),
        is_active: true,
      })
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, reward: data });
  }

  if (action === "create_campaign") {
    const { data, error } = await admin
      .from("reward_campaigns")
      .insert({
        name: String(body.name || "").trim(),
        description: String(body.description || "").trim(),
        multiplier: Math.max(1, Number(body.multiplier || 1.5)),
        bonus_points: Math.max(0, Number(body.bonusPoints || 0)),
        is_active: true,
      })
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, campaign: data });
  }

  return NextResponse.json({ error: "Unsupported admin rewards action." }, { status: 400 });
}

export async function PATCH(req: NextRequest) {
  const session = await checkServerSession();
  if (!session.isAdmin) {
    return NextResponse.json(
      { error: "Authorized owner admin access required." },
      { status: session.authenticated ? 403 : 401 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Service unavailable." }, { status: 503 });

  const body = await req.json();
  const target = String(body.target || "");

  if (target === "rule") {
    const { error } = await admin
      .from("reward_rules")
      .update({
        points: Math.max(0, Number(body.points)),
        is_active: Boolean(body.isActive),
        updated_at: new Date().toISOString(),
      })
      .eq("id", String(body.id));
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (target === "tier") {
    const { error } = await admin
      .from("reward_tiers")
      .update({
        min_lifetime_points: Math.max(0, Number(body.minLifetimePoints)),
        updated_at: new Date().toISOString(),
      })
      .eq("id", String(body.id));
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (target === "suspend") {
    const { error } = await admin
      .from("reward_accounts")
      .update({
        is_suspended: Boolean(body.isSuspended),
        suspension_reason: body.reason ? String(body.reason) : null,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", String(body.userId));
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported patch target." }, { status: 400 });
}
