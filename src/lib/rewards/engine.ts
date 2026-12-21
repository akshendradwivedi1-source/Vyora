import crypto from "crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { ACHIEVEMENT_CATALOG } from "./defaults";

function generateReferralCode(): string {
  return `VYR-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export function generateCouponCode(): string {
  return `VYORA-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function ensureRewardAccountAndReferralCode(userId: string) {
  const admin = createSupabaseAdminClient();
  if (!admin) return { ok: false, schemaPending: true };

  const { error: accErr } = await admin
    .from("reward_accounts")
    .upsert({ user_id: userId }, { onConflict: "user_id", ignoreDuplicates: true });

  if (accErr) {
    return { ok: false, schemaPending: true, error: accErr.message };
  }

  // Ensure unique referral code exists
  const { data: existingRef } = await admin
    .from("referral_codes")
    .select("code")
    .eq("user_id", userId)
    .maybeSingle();

  let referralCode = existingRef?.code || "";
  if (!referralCode) {
    referralCode = generateReferralCode();
    await admin
      .from("referral_codes")
      .upsert({ user_id: userId, code: referralCode }, { onConflict: "user_id", ignoreDuplicates: true });
  }

  // Idempotently award account_created bonus (50 pts)
  await awardRulePoints({
    userId,
    ruleId: "account_created",
    description: "Welcome to VYORA Rewards (Account Created)",
    idempotencyKey: `rule:account_created:${userId}`,
  });

  return { ok: true, schemaPending: false, referralCode };
}

export async function awardRulePoints(params: {
  userId: string;
  ruleId: string;
  description: string;
  orderId?: string | null;
  idempotencyKey: string;
  pointsOverride?: number;
  metadata?: Record<string, unknown>;
}) {
  const admin = createSupabaseAdminClient();
  if (!admin) return { ok: false };

  const { data: rule } = await admin
    .from("reward_rules")
    .select("*")
    .eq("id", params.ruleId)
    .maybeSingle();

  if (!rule || !rule.is_active) {
    return { ok: false, skipped: "rule_inactive" };
  }

  if (rule.max_per_user !== null && rule.max_per_user !== undefined) {
    const { count } = await admin
      .from("reward_transactions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", params.userId)
      .eq("rule_id", params.ruleId)
      .eq("tx_type", "earn");
    if ((count ?? 0) >= Number(rule.max_per_user)) {
      return { ok: false, skipped: "max_per_user_reached" };
    }
  }

  let points = params.pointsOverride ?? Number(rule.points);

  // Apply active promotional campaign multiplier on purchase_spend if running
  if (params.ruleId === "purchase_spend") {
    const nowIso = new Date().toISOString();
    const { data: campaigns } = await admin
      .from("reward_campaigns")
      .select("*")
      .eq("is_active", true)
      .lte("starts_at", nowIso);

    const activeCampaign = (campaigns ?? []).find(
      (c) => !c.ends_at || String(c.ends_at) > nowIso
    );
    if (activeCampaign) {
      points = Math.round(points * Number(activeCampaign.multiplier || 1)) + Number(activeCampaign.bonus_points || 0);
    }
  }

  if (points <= 0) return { ok: false, skipped: "zero_points" };

  const { data: rpcRes, error } = await admin.rpc("credit_reward_points", {
    p_user_id: params.userId,
    p_points_delta: points,
    p_tx_type: "earn",
    p_description: params.description,
    p_rule_id: params.ruleId,
    p_order_id: params.orderId || null,
    p_idempotency_key: params.idempotencyKey,
    p_metadata: params.metadata || {},
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true, result: rpcRes };
}

export async function unlockAchievement(userId: string, badgeKey: string) {
  const admin = createSupabaseAdminClient();
  if (!admin) return;
  const meta = ACHIEVEMENT_CATALOG.find((a) => a.badgeKey === badgeKey);
  if (!meta) return;

  await admin
    .from("reward_achievements")
    .upsert(
      {
        user_id: userId,
        badge_key: meta.badgeKey,
        title: meta.title,
        description: meta.description,
      },
      { onConflict: "user_id,badge_key", ignoreDuplicates: true }
    );
}

export async function evaluateUserAchievements(userId: string) {
  const admin = createSupabaseAdminClient();
  if (!admin) return;

  const [{ data: acc }, { data: orders }] = await Promise.all([
    admin.from("reward_accounts").select("tier_id").eq("user_id", userId).maybeSingle(),
    admin
      .from("orders")
      .select("id, items")
      .eq("user_id", userId)
      .in("payment_status", ["paid", "demo_paid"])
      .neq("status", "cancelled"),
  ]);

  const paidOrders = orders ?? [];
  if (paidOrders.length >= 1) {
    await unlockAchievement(userId, "first_sip");
  }
  if (paidOrders.length >= 3) {
    await unlockAchievement(userId, "loyal_customer");
  }

  const distinctSlugs = new Set<string>();
  for (const ord of paidOrders) {
    if (Array.isArray(ord.items)) {
      for (const item of ord.items as Array<{ slug?: string; productId?: string }>) {
        if (item.slug || item.productId) {
          distinctSlugs.add(String(item.slug || item.productId));
        }
      }
    }
  }
  if (distinctSlugs.size >= 2) {
    await unlockAchievement(userId, "flavour_collector");
    await unlockAchievement(userId, "vyora_explorer");
  }
  if (acc?.tier_id && acc.tier_id !== "starter") {
    await unlockAchievement(userId, "vyora_explorer");
  }
  if (acc?.tier_id === "vip") {
    await unlockAchievement(userId, "vyora_vip");
  }
}

export async function awardOrderPaidRewards(orderId: string) {
  const admin = createSupabaseAdminClient();
  if (!admin) return;

  const { data: order } = await admin
    .from("orders")
    .select("id, user_id, order_number, total_inr, payment_status, status")
    .eq("id", orderId)
    .maybeSingle();

  if (!order || !order.user_id) return;
  if (!["paid", "demo_paid"].includes(String(order.payment_status))) return;
  if (order.status === "cancelled") return;

  const userId = String(order.user_id);
  await ensureRewardAccountAndReferralCode(userId);

  // Mark any reserved coupon for this order as used
  await admin
    .from("reward_redemptions")
    .update({
      status: "used",
      used_order_id: order.id,
      updated_at: new Date().toISOString(),
    })
    .eq("reserved_order_id", order.id)
    .eq("status", "reserved");

  // Count paid orders to check first_purchase eligibility
  const { count: paidCount } = await admin
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .in("payment_status", ["paid", "demo_paid"])
    .neq("status", "cancelled");

  if ((paidCount ?? 0) === 1) {
    await awardRulePoints({
      userId,
      ruleId: "first_purchase",
      orderId: order.id,
      description: `First Purchase Bonus (${order.order_number})`,
      idempotencyKey: `rule:first_purchase:${userId}`,
    });
  }

  // Spend points: rule.points per ₹100 paid
  const { data: spendRule } = await admin
    .from("reward_rules")
    .select("points")
    .eq("id", "purchase_spend")
    .maybeSingle();

  const per100 = Number(spendRule?.points ?? 10);
  const spendPts = Math.floor(Number(order.total_inr) / 100) * per100;
  if (spendPts > 0) {
    await awardRulePoints({
      userId,
      ruleId: "purchase_spend",
      orderId: order.id,
      pointsOverride: spendPts,
      description: `Purchase Reward (${order.order_number} · ₹${order.total_inr})`,
      idempotencyKey: `order:spend:${order.id}`,
    });
  }

  // Qualify pending referral if this user was referred
  const { data: pendingRef } = await admin
    .from("referral_events")
    .select("*")
    .eq("referred_user_id", userId)
    .eq("status", "pending")
    .maybeSingle();

  if (pendingRef && pendingRef.referrer_user_id !== userId) {
    const refAward = await awardRulePoints({
      userId: String(pendingRef.referrer_user_id),
      ruleId: "referral_qualifying",
      orderId: order.id,
      description: `Referral Bonus (Friend completed ${order.order_number})`,
      idempotencyKey: `referral:qualify:${pendingRef.id}`,
    });

    if (refAward.ok) {
      await admin
        .from("referral_events")
        .update({
          status: "qualified",
          qualifying_order_id: order.id,
          points_awarded: Number((refAward.result as { available_points?: number }) ? 100 : 100),
          qualified_at: new Date().toISOString(),
        })
        .eq("id", pendingRef.id);
    }
  }

  await evaluateUserAchievements(userId);
}

export async function reverseOrderRewards(orderId: string) {
  const admin = createSupabaseAdminClient();
  if (!admin) return;

  // Release any reserved/used coupon? Only release reserved; used coupons on cancelled orders can be restored to active
  await admin
    .from("reward_redemptions")
    .update({
      status: "active",
      reserved_order_id: null,
      updated_at: new Date().toISOString(),
    })
    .eq("reserved_order_id", orderId)
    .eq("status", "reserved");

  const { data: earnedTx } = await admin
    .from("reward_transactions")
    .select("*")
    .eq("order_id", orderId)
    .eq("tx_type", "earn");

  for (const tx of earnedTx ?? []) {
    if (Number(tx.points_delta) > 0) {
      await admin.rpc("credit_reward_points", {
        p_user_id: tx.user_id,
        p_points_delta: -Number(tx.points_delta),
        p_tx_type: "reversal",
        p_description: `Reversed points for cancelled/refunded order`,
        p_order_id: orderId,
        p_idempotency_key: `reversal:${tx.id}`,
      });
    }
  }
}

export async function validateCouponForOrder(params: {
  userId: string;
  couponCode: string;
  subtotalInr: number;
  shippingInr: number;
}) {
  const admin = createSupabaseAdminClient();
  if (!admin) return { valid: false, error: "Rewards service unavailable." };

  const code = params.couponCode.trim().toUpperCase();
  if (!code) return { valid: false, error: "Enter a coupon code." };

  const { data: red } = await admin
    .from("reward_redemptions")
    .select("*")
    .eq("coupon_code", code)
    .eq("user_id", params.userId)
    .maybeSingle();

  if (!red) {
    return { valid: false, error: "Coupon not found for your account." };
  }
  if (red.status !== "active") {
    return { valid: false, error: `Coupon is already ${red.status}.` };
  }
  if (new Date(red.expires_at).getTime() < Date.now()) {
    await admin
      .from("reward_redemptions")
      .update({ status: "expired", updated_at: new Date().toISOString() })
      .eq("id", red.id);
    return { valid: false, error: "This coupon has expired." };
  }
  if (params.subtotalInr < Number(red.min_order_inr || 0)) {
    return {
      valid: false,
      error: `Minimum order of ₹${red.min_order_inr} required for this coupon.`,
    };
  }

  let discountInr = 0;
  if (red.reward_type === "flat_discount") {
    discountInr = Math.min(Number(red.discount_value), Math.floor(params.subtotalInr * 0.5));
  } else if (red.reward_type === "percent_discount") {
    discountInr = Math.min(
      Math.round((params.subtotalInr * Number(red.discount_value)) / 100),
      Math.floor(params.subtotalInr * 0.5)
    );
  } else if (red.reward_type === "free_shipping") {
    discountInr = params.shippingInr;
  }

  return {
    valid: true,
    redemptionId: red.id,
    couponCode: red.coupon_code,
    rewardTitle: red.reward_title,
    discountInr: Math.max(0, discountInr),
  };
}

export async function reserveCouponForOrder(redemptionId: string, orderId: string) {
  const admin = createSupabaseAdminClient();
  if (!admin) return;
  await admin
    .from("reward_redemptions")
    .update({
      status: "reserved",
      reserved_order_id: orderId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", redemptionId)
    .eq("status", "active");
}

export async function releaseReservedCoupon(orderId: string) {
  const admin = createSupabaseAdminClient();
  if (!admin) return;
  await admin
    .from("reward_redemptions")
    .update({
      status: "active",
      reserved_order_id: null,
      updated_at: new Date().toISOString(),
    })
    .eq("reserved_order_id", orderId)
    .eq("status", "reserved");
}
