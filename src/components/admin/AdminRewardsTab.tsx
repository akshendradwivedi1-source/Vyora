"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, ShieldAlert, Trophy } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

interface AdminRewardsState {
  schemaPending?: boolean;
  message?: string;
  analytics?: {
    totalAccounts: number;
    totalOutstanding: number;
    totalIssued: number;
    totalRedeemed: number;
    totalRedemptions: number;
  };
  accounts?: Array<{
    userId: string;
    email: string;
    name: string;
    availablePoints: number;
    lifetimePoints: number;
    redeemedPoints: number;
    tierId: string;
    isSuspended: boolean;
  }>;
  rules?: Array<{
    id: string;
    title: string;
    points: number;
    is_active: boolean;
  }>;
  tiers?: Array<{
    id: string;
    name: string;
    min_lifetime_points: number;
  }>;
  campaigns?: Array<{
    id: string;
    name: string;
    multiplier: number;
    bonus_points: number;
    is_active: boolean;
  }>;
}

export function AdminRewardsTab() {
  const { pushToast } = useToast();
  const [data, setData] = useState<AdminRewardsState | null>(null);
  const [loading, setLoading] = useState(true);

  // Manual adjustment form
  const [adjUserId, setAdjUserId] = useState("");
  const [adjDelta, setAdjDelta] = useState("100");
  const [adjReason, setAdjReason] = useState("");

  // New campaign form
  const [campName, setCampName] = useState("");
  const [campMult, setCampMult] = useState("2");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/rewards");
      const json = await res.json();
      setData(json);
      if (json.accounts?.[0]?.userId && !adjUserId) {
        setAdjUserId(json.accounts[0].userId);
      }
    } finally {
      setLoading(false);
    }
  }, [adjUserId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdjustPoints = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/rewards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "adjust_points",
        userId: adjUserId,
        pointsDelta: Number(adjDelta),
        reason: adjReason,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      pushToast(json.error || "Adjustment failed.", "error");
      return;
    }
    pushToast("Points adjusted & logged!");
    setAdjReason("");
    await load();
  };

  const handleRuleUpdate = async (id: string, points: number, isActive: boolean) => {
    const res = await fetch("/api/admin/rewards", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "rule", id, points, isActive }),
    });
    if (res.ok) {
      pushToast("Rule updated.");
      await load();
    }
  };

  const handleSuspendToggle = async (userId: string, currentlySuspended: boolean) => {
    const res = await fetch("/api/admin/rewards", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        target: "suspend",
        userId,
        isSuspended: !currentlySuspended,
        reason: !currentlySuspended ? "Suspended by owner admin" : null,
      }),
    });
    if (res.ok) {
      pushToast(!currentlySuspended ? "Account suspended." : "Account unsuspended.");
      await load();
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/rewards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_campaign",
        name: campName,
        description: `${campMult}x points promotional campaign`,
        multiplier: Number(campMult),
        bonusPoints: 0,
      }),
    });
    if (res.ok) {
      pushToast("Campaign launched!");
      setCampName("");
      await load();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-[#C8FF2E]" />
      </div>
    );
  }

  if (data?.schemaPending) {
    return (
      <div className="rounded-3xl border border-amber-400/35 bg-amber-400/10 p-6 text-sm text-amber-100">
        <p className="font-heading font-bold">Rewards Tables Not Created Yet</p>
        <p className="mt-1 text-xs">{data.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Analytics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Reward Members", value: data?.analytics?.totalAccounts ?? 0 },
          { label: "Outstanding Points", value: (data?.analytics?.totalOutstanding ?? 0).toLocaleString() },
          { label: "Lifetime Issued", value: (data?.analytics?.totalIssued ?? 0).toLocaleString() },
          { label: "Coupons Redeemed", value: data?.analytics?.totalRedemptions ?? 0 },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-3xl border border-white/10 bg-[#0D0E15] p-5">
            <p className="text-[11px] font-heading uppercase tracking-wider text-white/50">
              {kpi.label}
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-[#C8FF2E]">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Manual Points Adjustment */}
      <form
        onSubmit={handleAdjustPoints}
        className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 space-y-4"
      >
        <h3 className="flex items-center gap-2 font-heading text-base font-bold text-white">
          <Trophy className="h-4 w-4 text-[#C8FF2E]" /> Manual Points Adjustment (Audited)
        </h3>
        <div className="grid gap-3 sm:grid-cols-4">
          <select
            value={adjUserId}
            onChange={(e) => setAdjUserId(e.target.value)}
            className="rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-xs text-white"
          >
            {(data?.accounts ?? []).map((a) => (
              <option key={a.userId} value={a.userId}>
                {a.email} ({a.availablePoints} pts)
              </option>
            ))}
          </select>
          <input
            type="number"
            required
            value={adjDelta}
            onChange={(e) => setAdjDelta(e.target.value)}
            placeholder="Points (+/-)"
            className="rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-xs text-white"
          />
          <input
            type="text"
            required
            value={adjReason}
            onChange={(e) => setAdjReason(e.target.value)}
            placeholder="Mandatory audit reason..."
            className="rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-xs text-white"
          />
          <button
            type="submit"
            className="rounded-full bg-[#C8FF2E] px-5 py-2.5 font-heading text-xs font-extrabold text-[#070A05] cursor-pointer"
          >
            Apply Adjustment
          </button>
        </div>
      </form>

      {/* Customer Balances */}
      <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6">
        <h3 className="font-heading text-base font-bold text-white">Customer Reward Balances</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 uppercase text-white/45">
              <tr>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Tier</th>
                <th className="py-2.5 pr-4">Available</th>
                <th className="py-2.5 pr-4">Lifetime</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {(data?.accounts ?? []).map((a) => (
                <tr key={a.userId}>
                  <td className="py-3 pr-4 text-white">{a.email}</td>
                  <td className="py-3 pr-4 uppercase text-[#C8FF2E] font-bold">{a.tierId}</td>
                  <td className="py-3 pr-4 font-bold text-white">{a.availablePoints}</td>
                  <td className="py-3 pr-4 text-white/70">{a.lifetimePoints}</td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => handleSuspendToggle(a.userId, a.isSuspended)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold uppercase cursor-pointer ${
                        a.isSuspended
                          ? "bg-rose-500/20 text-rose-300"
                          : "bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      <ShieldAlert className="h-3 w-3" />
                      {a.isSuspended ? "Suspended" : "Active"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rules & Campaigns */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 space-y-3">
          <h3 className="font-heading text-base font-bold text-white">Configurable Earning Rules</h3>
          {(data?.rules ?? []).map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-2 rounded-xl bg-black/35 p-3 text-xs">
              <span className="text-white/85 font-semibold">{r.title}</span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  defaultValue={r.points}
                  onBlur={(e) => handleRuleUpdate(r.id, Number(e.target.value), r.is_active)}
                  className="w-16 rounded-lg border border-white/15 bg-black/50 px-2 py-1 text-center text-white"
                />
                <button
                  type="button"
                  onClick={() => handleRuleUpdate(r.id, r.points, !r.is_active)}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                    r.is_active ? "bg-[#C8FF2E] text-[#070A05]" : "bg-white/10 text-white/50"
                  }`}
                >
                  {r.is_active ? "ON" : "OFF"}
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleCreateCampaign}
          className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 space-y-4"
        >
          <h3 className="flex items-center gap-2 font-heading text-base font-bold text-white">
            <Plus className="h-4 w-4 text-[#C8FF2E]" /> Bonus Campaign
          </h3>
          <input
            required
            value={campName}
            onChange={(e) => setCampName(e.target.value)}
            placeholder="Campaign name (e.g. Weekend 2x Spark)"
            className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-xs text-white"
          />
          <input
            type="number"
            step="0.5"
            min="1"
            value={campMult}
            onChange={(e) => setCampMult(e.target.value)}
            placeholder="Multiplier (e.g. 2)"
            className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-xs text-white"
          />
          <button
            type="submit"
            className="rounded-full bg-[#C8FF2E] px-5 py-2.5 font-heading text-xs font-extrabold text-[#070A05] cursor-pointer"
          >
            Launch Campaign
          </button>
        </form>
      </div>
    </div>
  );
}
