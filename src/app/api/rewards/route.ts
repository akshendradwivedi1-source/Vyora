import { NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { isSupabaseConfigured } from "@/lib/config";
import { DEFAULT_RULES, DEFAULT_TIERS } from "@/lib/rewards/defaults";
import { ensureRewardAccountAndReferralCode } from "@/lib/rewards/engine";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      authenticated: false,
      schemaPending: true,
      tiers: DEFAULT_TIERS,
      rules: DEFAULT_RULES,
      catalogue: [],
    });
  }

  const session = await checkServerSession();
  const admin = createSupabaseAdminClient();
  const supa = await createSupabaseServerClient();
  const reader = admin || supa;

  if (!reader) {
    return NextResponse.json({
      authenticated: false,
      schemaPending: true,
      tiers: DEFAULT_TIERS,
      rules: DEFAULT_RULES,
      catalogue: [],
    });
  }

  // Load public tiers, rules, catalogue, active campaigns
  const [{ data: tiers, error: tierErr }, { data: rules }, { data: catalogue }, { data: campaigns }] =
    await Promise.all([
      reader.from("reward_tiers").select("*").order("sort_order", { ascending: true }),
      reader.from("reward_rules").select("*").order("id"),
      reader.from("reward_catalogue").select("*").eq("is_active", true).order("points_required"),
      reader.from("reward_campaigns").select("*").eq("is_active", true),
    ]);

  if (tierErr) {
    return NextResponse.json({
      authenticated: session.authenticated,
      schemaPending: true,
      message: "Run supabase/migrations/20261221_rewards.sql in Supabase SQL Editor.",
      tiers: DEFAULT_TIERS,
      rules: DEFAULT_RULES,
      catalogue: [],
      campaigns: [],
    });
  }

  const mappedTiers = (tiers ?? []).map((t) => ({
    id: t.id,
    name: t.name,
    minLifetimePoints: t.min_lifetime_points,
    sortOrder: t.sort_order,
    badgeColor: t.badge_color,
    perks: Array.isArray(t.perks) ? t.perks : [],
  }));

  const mappedRules = (rules ?? []).map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    points: r.points,
    isActive: r.is_active,
    maxPerUser: r.max_per_user,
  }));

  const mappedCatalogue = (catalogue ?? []).map((c) => ({
    id: c.id,
    title: c.title,
    description: c.description,
    pointsRequired: c.points_required,
    rewardType: c.reward_type,
    discountValue: c.discount_value,
    minOrderInr: c.min_order_inr,
    minTierId: c.min_tier_id,
    expiryDays: c.expiry_days,
    isActive: c.is_active,
  }));

  if (!session.authenticated || !session.userId || !session.emailVerified) {
    return NextResponse.json({
      authenticated: false,
      schemaPending: false,
      tiers: mappedTiers,
      rules: mappedRules,
      catalogue: mappedCatalogue,
      campaigns: campaigns ?? [],
    });
  }

  const ensured = await ensureRewardAccountAndReferralCode(session.userId);
  if (!ensured.ok && ensured.schemaPending) {
    return NextResponse.json({
      authenticated: true,
      schemaPending: true,
      tiers: mappedTiers,
      rules: mappedRules,
      catalogue: mappedCatalogue,
    });
  }

  const [
    { data: account },
    { data: transactions },
    { data: redemptions },
    { data: refCode },
    { data: refEvents },
    { data: achievements },
  ] = await Promise.all([
    reader.from("reward_accounts").select("*").eq("user_id", session.userId).maybeSingle(),
    reader
      .from("reward_transactions")
      .select("*")
      .eq("user_id", session.userId)
      .order("created_at", { ascending: false })
      .limit(50),
    reader
      .from("reward_redemptions")
      .select("*")
      .eq("user_id", session.userId)
      .order("created_at", { ascending: false }),
    reader.from("referral_codes").select("code").eq("user_id", session.userId).maybeSingle(),
    reader
      .from("referral_events")
      .select("*")
      .eq("referrer_user_id", session.userId)
      .order("created_at", { ascending: false }),
    reader
      .from("reward_achievements")
      .select("*")
      .eq("user_id", session.userId)
      .order("unlocked_at", { ascending: false }),
  ]);

  return NextResponse.json({
    authenticated: true,
    schemaPending: false,
    tiers: mappedTiers,
    rules: mappedRules,
    catalogue: mappedCatalogue,
    campaigns: campaigns ?? [],
    account: account
      ? {
          userId: account.user_id,
          availablePoints: account.available_points,
          lifetimePoints: account.lifetime_points,
          redeemedPoints: account.redeemed_points,
          tierId: account.tier_id,
          isSuspended: Boolean(account.is_suspended),
          suspensionReason: account.suspension_reason,
        }
      : null,
    transactions: (transactions ?? []).map((tx) => ({
      id: tx.id,
      userId: tx.user_id,
      ruleId: tx.rule_id,
      orderId: tx.order_id,
      txType: tx.tx_type,
      pointsDelta: tx.points_delta,
      balanceAfter: tx.balance_after,
      description: tx.description,
      createdAt: tx.created_at,
    })),
    redemptions: (redemptions ?? []).map((r) => ({
      id: r.id,
      userId: r.user_id,
      rewardId: r.reward_id,
      rewardTitle: r.reward_title,
      rewardType: r.reward_type,
      discountValue: r.discount_value,
      minOrderInr: r.min_order_inr,
      pointsSpent: r.points_spent,
      couponCode: r.coupon_code,
      status: r.status,
      expiresAt: r.expires_at,
      createdAt: r.created_at,
    })),
    referralCode: refCode?.code || ensured.referralCode || "",
    referralEvents: (refEvents ?? []).map((ev) => ({
      id: ev.id,
      referralCode: ev.referral_code,
      status: ev.status,
      pointsAwarded: ev.points_awarded,
      createdAt: ev.created_at,
      qualifiedAt: ev.qualified_at,
    })),
    achievements: (achievements ?? []).map((a) => ({
      id: a.id,
      badgeKey: a.badge_key,
      title: a.title,
      description: a.description,
      unlockedAt: a.unlocked_at,
    })),
  });
}
