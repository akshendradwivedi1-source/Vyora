"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Award, Check, Copy, History, Loader2, Ticket, Users } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import type {
  ReferralEvent,
  RewardAccount,
  RewardAchievement,
  RewardRedemption,
  RewardTransaction,
} from "@/types/rewards";

export default function MyRewardsPage() {
  const { pushToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [account, setAccount] = useState<RewardAccount | null>(null);
  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);
  const [transactions, setTransactions] = useState<RewardTransaction[]>([]);
  const [referrals, setReferrals] = useState<ReferralEvent[]>([]);
  const [achievements, setAchievements] = useState<RewardAchievement[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/rewards", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setAccount(d.account ?? null);
        setRedemptions(d.redemptions ?? []);
        setTransactions(d.transactions ?? []);
        setReferrals(d.referralEvents ?? []);
        setAchievements(d.achievements ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      pushToast(`Copied ${code}!`);
      setTimeout(() => setCopiedCode(null), 1800);
    } catch {}
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] pt-32 pb-24 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#0F3526]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF9EE] pt-28 pb-24 text-[#0F3526] funky-dots">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
        <Link
          href="/rewards"
          className="inline-flex items-center gap-2 text-xs font-heading font-extrabold uppercase tracking-[0.18em] text-[#0F3526]/70 hover:text-[#0F3526]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to VYORA Rewards
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[32px] border-[3px] border-[#0F3526] bg-[#C8FF2E] p-7 funky-shadow-lg">
          <div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold">My Rewards</h1>
            <p className="mt-1 text-sm font-medium text-[#0F3526]/80">
              Active coupons, points ledger, referral history &amp; unlocked badges.
            </p>
          </div>
          <div className="rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE] px-6 py-3 text-center">
            <p className="text-[10px] font-heading font-extrabold uppercase">Available Balance</p>
            <p className="font-display text-3xl font-extrabold">
              {(account?.availablePoints ?? 0).toLocaleString()} pts
            </p>
          </div>
        </div>

        {/* Redeemed Coupons */}
        <div className="rounded-[32px] border-[3px] border-[#0F3526] bg-white p-6 sm:p-8 funky-shadow">
          <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold">
            <Ticket className="h-6 w-6 text-[#FF6B1A]" /> My Coupons &amp; Redemptions
          </h2>
          {redemptions.length === 0 ? (
            <p className="mt-4 text-sm text-[#0F3526]/65">
              No redeemed coupons yet. Redeem points on the Rewards Dashboard!
            </p>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {redemptions.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border-2 border-[#0F3526] bg-[#FAF1DE] p-4"
                >
                  <div>
                    <span
                      className={`inline-block rounded-full border border-[#0F3526] px-2.5 py-0.5 text-[10px] font-heading font-extrabold uppercase ${
                        r.status === "active"
                          ? "bg-[#C8FF2E]"
                          : r.status === "used"
                          ? "bg-[#1FE4D4]"
                          : "bg-white"
                      }`}
                    >
                      {r.status}
                    </span>
                    <p className="mt-1.5 font-display text-base font-extrabold">{r.rewardTitle}</p>
                    <p className="font-mono text-xs font-bold">{r.couponCode}</p>
                    <p className="mt-1 text-[11px] text-[#0F3526]/60">
                      Expires {new Date(r.expiresAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCode(r.couponCode)}
                    className="inline-flex items-center gap-1 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-2 text-xs font-heading font-extrabold cursor-pointer hover:bg-[#FFE436]"
                  >
                    {copiedCode === r.couponCode ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    Copy
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Points Ledger */}
        <div className="rounded-[32px] border-[3px] border-[#0F3526] bg-white p-6 sm:p-8 funky-shadow">
          <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold">
            <History className="h-6 w-6 text-[#0F3526]" /> Points Transaction History
          </h2>
          {transactions.length === 0 ? (
            <p className="mt-4 text-sm text-[#0F3526]/65">No points activity recorded yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#0F3526]/15">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <div>
                    <p className="font-bold">{tx.description}</p>
                    <p className="text-xs text-[#0F3526]/55">
                      {new Date(tx.createdAt).toLocaleString("en-IN")} · Balance: {tx.balanceAfter}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border border-[#0F3526] px-3 py-1 font-heading text-xs font-extrabold ${
                      tx.pointsDelta >= 0 ? "bg-[#C8FF2E]" : "bg-[#FFB8D9]"
                    }`}
                  >
                    {tx.pointsDelta >= 0 ? `+${tx.pointsDelta}` : tx.pointsDelta} pts
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Referrals & Achievements */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[28px] border-[3px] border-[#0F3526] bg-white p-6 funky-shadow">
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
              <Users className="h-5 w-5 text-[#1FE4D4]" /> Referral History ({referrals.length})
            </h2>
            {referrals.length === 0 ? (
              <p className="mt-3 text-xs text-[#0F3526]/60">No referrals yet.</p>
            ) : (
              <ul className="mt-4 space-y-2 text-xs">
                {referrals.map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center justify-between rounded-xl border border-[#0F3526]/20 bg-[#FAF1DE] px-3.5 py-2.5"
                  >
                    <span className="font-bold">{r.referralCode}</span>
                    <span className="uppercase font-heading font-extrabold">{r.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-[28px] border-[3px] border-[#0F3526] bg-white p-6 funky-shadow">
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
              <Award className="h-5 w-5 text-[#FF6B1A]" /> Unlocked Badges ({achievements.length})
            </h2>
            {achievements.length === 0 ? (
              <p className="mt-3 text-xs text-[#0F3526]/60">
                Complete your first purchase to unlock First Sip!
              </p>
            ) : (
              <ul className="mt-4 space-y-2 text-xs">
                {achievements.map((a) => (
                  <li
                    key={a.id}
                    className="rounded-xl border border-[#0F3526]/20 bg-[#FFE436]/50 px-3.5 py-2.5"
                  >
                    <p className="font-heading font-extrabold">{a.title}</p>
                    <p className="text-[#0F3526]/70">{a.description}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
