"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Check,
  Copy,
  Gift,
  Loader2,
  Share2,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { ACHIEVEMENT_CATALOG } from "@/lib/rewards/defaults";
import { BlossomLayer } from "@/components/home/BlossomLayer";
import { DancingTeddy } from "@/components/home/DancingTeddy";
import type {
  ReferralEvent,
  RewardAccount,
  RewardAchievement,
  RewardCatalogueItem,
  RewardRedemption,
  RewardRule,
  RewardTier,
  RewardTransaction,
} from "@/types/rewards";

interface RewardsPayload {
  authenticated: boolean;
  schemaPending: boolean;
  tiers: RewardTier[];
  rules: RewardRule[];
  catalogue: RewardCatalogueItem[];
  account?: RewardAccount | null;
  transactions?: RewardTransaction[];
  redemptions?: RewardRedemption[];
  referralCode?: string;
  referralEvents?: ReferralEvent[];
  achievements?: RewardAchievement[];
}

export default function RewardsDashboardPage() {
  const { user, emailVerified } = useAuth();
  const { pushToast } = useToast();
  const [data, setData] = useState<RewardsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [confettiCode, setConfettiCode] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [friendCode, setFriendCode] = useState("");
  const [linkingRef, setLinkingRef] = useState(false);

  const loadRewards = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/rewards", { cache: "no-store" });
      const json = await res.json();
      setData(json);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRewards();
  }, [loadRewards, user, emailVerified]);

  const handleRedeem = async (reward: RewardCatalogueItem) => {
    setRedeemingId(reward.id);
    try {
      const res = await fetch("/api/rewards/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rewardId: reward.id }),
      });
      const json = await res.json();
      if (!res.ok) {
        pushToast(json.error || "Could not redeem reward.", "error");
        return;
      }
      setConfettiCode(json.couponCode);
      pushToast(`Redeemed! Coupon ${json.couponCode} added to My Rewards 🎉`);
      await loadRewards();
    } finally {
      setRedeemingId(null);
    }
  };

  const handleCopyReferral = async () => {
    if (!data?.referralCode) return;
    const url = `${window.location.origin}/auth/signup?ref=${data.referralCode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedRef(true);
      pushToast("Referral link copied!");
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {}
  };

  const handleLinkReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendCode.trim()) return;
    setLinkingRef(true);
    try {
      const res = await fetch("/api/rewards/referral", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referralCode: friendCode.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        pushToast(json.error || "Could not link referral.", "error");
        return;
      }
      pushToast(json.message);
      setFriendCode("");
      await loadRewards();
    } finally {
      setLinkingRef(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] pt-32 pb-24 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#0F3526]" />
      </div>
    );
  }

  const tiers = data?.tiers ?? [];
  const account = data?.account;
  const currentTier =
    tiers.find((t) => t.id === (account?.tierId || "starter")) ?? tiers[0];
  const nextTier =
    tiers.find((t) => t.minLifetimePoints > (account?.lifetimePoints ?? 0)) ?? null;
  const progressPct = nextTier
    ? Math.min(
        100,
        Math.round(
          (((account?.lifetimePoints ?? 0) - (currentTier?.minLifetimePoints ?? 0)) /
            Math.max(1, nextTier.minLifetimePoints - (currentTier?.minLifetimePoints ?? 0))) *
            100
        )
      )
    : 100;

  const unlockedKeys = new Set((data?.achievements ?? []).map((a) => a.badgeKey));

  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(155deg,#FFF9EE_0%,#FFE436_48%,#C8FF2E_100%)] pt-28 pb-24 text-[#0F3526]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 funky-dots" />
      <BlossomLayer variant="hero" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] funky-shadow-sm -rotate-1">
              <Trophy className="h-3.5 w-3.5 text-[#FF6B1A]" /> VYORA Rewards
            </span>
            <h1 className="mt-3 font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-[#0F3526]">
              Sip, Earn, Celebrate!
            </h1>
            <p className="mt-2 max-w-xl text-sm sm:text-base font-medium text-[#0F3526]/80">
              Earn points on every chilled VYORA order, unlock VIP tiers, refer friends, and redeem instant coupons.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <DancingTeddy mood="groove" greeting="Earn points! ✨" />
            <Link
              href="/rewards/my-rewards"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-6 py-3 font-heading text-xs sm:text-sm font-extrabold text-[#FFE436] funky-shadow-sm hover:bg-[#FF6B1A] hover:text-[#FFF9EE]"
            >
              My Rewards &amp; History <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Schema Pending Notice */}
        {data?.schemaPending && (
          <div className="flex items-start gap-3 rounded-3xl border-[3px] border-[#0F3526] bg-[#FFF9EE] p-5 text-sm funky-shadow">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF6B1A]" />
            <div>
              <p className="font-heading font-extrabold">Rewards Database Migration Needed</p>
              <p className="mt-1 text-xs text-[#0F3526]/75">
                Run <code>supabase/migrations/20261221_rewards.sql</code> in Supabase Dashboard → SQL Editor to activate live points, tier tracking, referrals, and coupon redemptions.
              </p>
            </div>
          </div>
        )}

        {/* Guest Sign-In Prompt */}
        {!data?.authenticated && (
          <div className="flex flex-col items-center justify-between gap-4 rounded-[32px] border-[3px] border-[#0F3526] bg-[#FFF9EE] p-7 sm:flex-row funky-shadow-lg">
            <div>
              <h2 className="font-display text-2xl font-extrabold">
                Sign in to start earning 50 welcome points!
              </h2>
              <p className="mt-1 text-sm text-[#0F3526]/75">
                Create a verified VYORA account to unlock your personal referral link, track points, and redeem coupons.
              </p>
            </div>
            <Link
              href="/auth/login?next=/rewards"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] px-7 py-3.5 font-heading text-sm font-extrabold text-[#0F3526] funky-shadow-sm hover:bg-[#FFE436]"
            >
              Sign In / Join Now <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Confetti Redemption Banner */}
        <AnimatePresence>
          {confettiCode && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border-[3px] border-[#0F3526] bg-[#1FE4D4] p-6 funky-shadow-lg"
            >
              <div>
                <p className="font-heading text-xs font-extrabold uppercase tracking-wider">
                  🎉 Reward Unlocked!
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold">
                  Coupon Code: <span className="underline">{confettiCode}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(confettiCode);
                  pushToast("Coupon copied!");
                }}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-5 py-2.5 font-heading text-xs font-extrabold cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" /> Copy Code
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Points Summary & Tier Progress */}
        {data?.authenticated && account && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
              <motion.div
                whileHover={{ y: -4 }}
                className="rounded-[28px] border-[3px] border-[#0F3526] bg-[#FFF9EE] p-6 funky-shadow"
              >
                <p className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#0F3526]/60">
                  Available Points
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold text-[#0F3526]">
                  {account.availablePoints.toLocaleString()}
                </p>
                <span className="mt-2 inline-block rounded-full bg-[#C8FF2E] border border-[#0F3526] px-2.5 py-0.5 text-[10px] font-bold">
                  Ready to redeem
                </span>
              </motion.div>

              <motion.div
                whileHover={{ y: -4 }}
                className="rounded-[28px] border-[3px] border-[#0F3526] bg-[#1FE4D4] p-6 funky-shadow"
              >
                <p className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#0F3526]/70">
                  Lifetime Earned
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold text-[#0F3526]">
                  {account.lifetimePoints.toLocaleString()}
                </p>
                <span className="mt-2 inline-block rounded-full bg-[#FFF9EE] border border-[#0F3526] px-2.5 py-0.5 text-[10px] font-bold">
                  All-time spark
                </span>
              </motion.div>

              <motion.div
                whileHover={{ y: -4 }}
                className="rounded-[28px] border-[3px] border-[#0F3526] bg-[#FFB8D9] p-6 funky-shadow"
              >
                <p className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#0F3526]/70">
                  Points Redeemed
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold text-[#0F3526]">
                  {account.redeemedPoints.toLocaleString()}
                </p>
                <span className="mt-2 inline-block rounded-full bg-[#FFF9EE] border border-[#0F3526] px-2.5 py-0.5 text-[10px] font-bold">
                  Rewards claimed
                </span>
              </motion.div>
            </div>

            {/* Membership Tier Progress */}
            <div className="rounded-[28px] border-[3px] border-[#0F3526] bg-[#0F3526] p-6 text-[#FFF9EE] funky-shadow lg:col-span-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-heading font-extrabold uppercase tracking-wider text-[#FFE436]">
                  Current Membership
                </span>
                <span
                  className="rounded-full border border-[#0F3526] px-3 py-1 text-xs font-heading font-extrabold text-[#0F3526]"
                  style={{ backgroundColor: currentTier?.badgeColor || "#C8FF2E" }}
                >
                  {currentTier?.name || "VYORA Starter"}
                </span>
              </div>

              <div className="mt-4 h-4 w-full overflow-hidden rounded-full border-2 border-[#FFF9EE]/30 bg-black/40">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full rounded-full bg-[#C8FF2E]"
                />
              </div>

              <p className="mt-3 text-xs font-medium text-[#FFF9EE]/80">
                {nextTier ? (
                  <>
                    <strong>
                      {(nextTier.minLifetimePoints - account.lifetimePoints).toLocaleString()} pts
                    </strong>{" "}
                    needed to unlock <strong>{nextTier.name}</strong>!
                  </>
                ) : (
                  "👑 Highest tier unlocked: VYORA VIP!"
                )}
              </p>
            </div>
          </div>
        )}

        {/* Redeem Rewards Catalogue */}
        <div className="rounded-[36px] border-[3px] border-[#0F3526] bg-[#FFF9EE] p-7 sm:p-10 funky-shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-3xl font-extrabold">
              <Gift className="h-7 w-7 text-[#FF6B1A]" /> Redeem Rewards
            </h2>
            <span className="rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-4 py-1 text-xs font-heading font-extrabold">
              Instant Coupon Codes
            </span>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(data?.catalogue ?? []).map((reward) => {
              const canAfford = (account?.availablePoints ?? 0) >= reward.pointsRequired;
              return (
                <motion.div
                  key={reward.id}
                  whileHover={{ y: -5 }}
                  className="flex flex-col justify-between rounded-[26px] border-2 border-[#0F3526] bg-[#FAF1DE] p-5 funky-shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-[#0F3526] bg-[#C8FF2E] px-3 py-0.5 text-[11px] font-heading font-extrabold">
                        {reward.pointsRequired.toLocaleString()} pts
                      </span>
                      {reward.minOrderInr > 0 && (
                        <span className="text-[11px] font-bold text-[#0F3526]/60">
                          Min ₹{reward.minOrderInr}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 font-display text-xl font-extrabold">{reward.title}</h3>
                    <p className="mt-1 text-xs font-medium text-[#0F3526]/75">
                      {reward.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!data?.authenticated || !canAfford || redeemingId === reward.id}
                    onClick={() => handleRedeem(reward)}
                    className="mt-5 w-full rounded-full border-2 border-[#0F3526] bg-[#0F3526] py-2.5 font-heading text-xs font-extrabold text-[#FFE436] transition hover:bg-[#FF6B1A] hover:text-[#FFF9EE] cursor-pointer disabled:opacity-45"
                  >
                    {redeemingId === reward.id
                      ? "Redeeming..."
                      : !data?.authenticated
                      ? "Sign in to Redeem"
                      : canAfford
                      ? "Redeem Points"
                      : `Need ${reward.pointsRequired - (account?.availablePoints ?? 0)} more pts`}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Referral Programme + Earning Rules */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Referral Card */}
          <div className="rounded-[32px] border-[3px] border-[#0F3526] bg-[#1FE4D4] p-7 funky-shadow-lg lg:col-span-5 space-y-5">
            <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold">
              <Users className="h-6 w-6" /> Refer &amp; Earn 100 pts
            </h2>
            <p className="text-sm font-medium text-[#0F3526]/85">
              Share your unique referral link. You earn 100 points once your friend completes their first paid order!
            </p>

            {data?.authenticated && data.referralCode ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-3">
                  <span className="font-mono text-sm font-extrabold">{data.referralCode}</span>
                  <button
                    type="button"
                    onClick={handleCopyReferral}
                    className="inline-flex items-center gap-1 rounded-full border border-[#0F3526] bg-[#C8FF2E] px-3.5 py-1 text-xs font-heading font-extrabold cursor-pointer"
                  >
                    {copiedRef ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                    {copiedRef ? "Copied" : "Copy Link"}
                  </button>
                </div>

                <form onSubmit={handleLinkReferral} className="flex gap-2">
                  <input
                    value={friendCode}
                    onChange={(e) => setFriendCode(e.target.value.toUpperCase())}
                    placeholder="Have a friend's code? (VYR-...)"
                    className="flex-1 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-2 text-xs font-bold"
                  />
                  <button
                    type="submit"
                    disabled={linkingRef}
                    className="rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-4 py-2 text-xs font-heading font-extrabold text-[#FFE436] cursor-pointer"
                  >
                    {linkingRef ? "..." : "Apply"}
                  </button>
                </form>

                <p className="text-xs font-bold">
                  Successful referrals:{" "}
                  {(data.referralEvents ?? []).filter((r) => r.status === "qualified").length} ·
                  Pending:{" "}
                  {(data.referralEvents ?? []).filter((r) => r.status === "pending").length}
                </p>
              </div>
            ) : (
              <Link
                href="/auth/login?next=/rewards"
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-5 py-2.5 text-xs font-heading font-extrabold"
              >
                Sign in to get your referral code
              </Link>
            )}
          </div>

          {/* Earning Rules & Daily Challenges */}
          <div className="rounded-[32px] border-[3px] border-[#0F3526] bg-[#FFF9EE] p-7 funky-shadow-lg lg:col-span-7">
            <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold">
              <Zap className="h-6 w-6 text-[#FF6B1A]" /> How to Earn Points
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {(data?.rules ?? []).map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#0F3526]/20 bg-[#FAF1DE] p-4"
                >
                  <div>
                    <p className="font-heading text-sm font-extrabold">{rule.title}</p>
                    <p className="text-[11px] text-[#0F3526]/65">{rule.description}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#0F3526] bg-[#C8FF2E] px-3 py-1 font-heading text-xs font-extrabold">
                    +{rule.points}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Achievement Badges */}
        <div className="rounded-[36px] border-[3px] border-[#0F3526] bg-[#FFB8D9] p-7 sm:p-10 funky-shadow-lg">
          <h2 className="flex items-center gap-2 font-display text-3xl font-extrabold">
            <Award className="h-7 w-7" /> Achievement Badges
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {ACHIEVEMENT_CATALOG.map((badge) => {
              const unlocked = unlockedKeys.has(badge.badgeKey);
              return (
                <div
                  key={badge.badgeKey}
                  className={`rounded-3xl border-2 border-[#0F3526] p-5 text-center transition ${
                    unlocked ? "bg-[#FFF9EE] funky-shadow-sm" : "bg-[#FFF9EE]/55 opacity-70"
                  }`}
                >
                  <span className="text-3xl">{badge.emoji}</span>
                  <h3 className="mt-2 font-display text-base font-extrabold">{badge.title}</h3>
                  <p className="mt-1 text-[11px] text-[#0F3526]/70">{badge.description}</p>
                  <span
                    className={`mt-3 inline-block rounded-full border border-[#0F3526] px-2.5 py-0.5 text-[10px] font-heading font-extrabold uppercase ${
                      unlocked ? "bg-[#C8FF2E]" : "bg-white"
                    }`}
                  >
                    {unlocked ? "Unlocked ✓" : "Locked"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
