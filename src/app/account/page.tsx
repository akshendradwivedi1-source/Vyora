"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  LogOut,
  MapPin,
  Package,
  Plus,
  Save,
  Shield,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/pricing";
import type { OrderRecord, SavedAddress } from "@/types";

const TRACK_STEPS = ["paid", "processing", "shipped", "delivered"] as const;

export default function AccountPage() {
  const router = useRouter();
  const {
    user,
    profile,
    emailVerified,
    isAdmin,
    loading,
    supabaseEnabled,
    signOut,
    refreshProfile,
  } = useAuth();
  const { pushToast } = useToast();

  const [tab, setTab] = useState<"orders" | "profile" | "addresses">("orders");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [resendingVerify, setResendingVerify] = useState(false);

  // Profile edit state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // New address state
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    isDefault: true,
  });

  useEffect(() => {
    setFullName(profile?.fullName ?? "");
    setPhone(profile?.phone ?? "");
    setAddrForm((prev) => ({
      ...prev,
      fullName: prev.fullName || profile?.fullName || "",
      phone: prev.phone || profile?.phone || "",
    }));
  }, [profile]);

  useEffect(() => {
    if (loading) return;
    if (supabaseEnabled && (!user || !emailVerified)) {
      setDataLoading(false);
      return;
    }

    Promise.all([
      fetch("/api/orders").then((r) => r.json()).catch(() => ({ orders: [] })),
      supabaseEnabled
        ? fetch("/api/account/addresses").then((r) => r.json()).catch(() => ({ addresses: [] }))
        : Promise.resolve({ addresses: [] }),
    ])
      .then(([ordData, addrData]) => {
        if (Array.isArray(ordData.orders)) setOrders(ordData.orders);
        if (Array.isArray(addrData.addresses)) setAddresses(addrData.addresses);
      })
      .finally(() => setDataLoading(false));
  }, [loading, supabaseEnabled, user, emailVerified]);

  const handleResendVerification = async () => {
    if (!user?.email) return;
    setResendingVerify(true);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error || "Could not resend verification email.", "error");
        return;
      }
      pushToast("6-digit verification OTP sent!");
      router.push(
        `/auth/verify-otp?email=${encodeURIComponent(user.email)}&purpose=signup&next=/account`
      );
    } finally {
      setResendingVerify(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error || "Could not update profile.", "error");
        return;
      }
      await refreshProfile();
      pushToast("Profile updated!");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addrForm),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error || "Could not save address.", "error");
        return;
      }
      setAddresses((prev) => [data.address, ...prev]);
      setShowAddrForm(false);
      setAddrForm({
        label: "Home",
        fullName: profile?.fullName ?? "",
        phone: profile?.phone ?? "",
        line1: "",
        line2: "",
        city: "",
        state: "",
        postalCode: "",
        isDefault: false,
      });
      pushToast("Delivery address saved!");
    } finally {
      setSavingAddr(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/account/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      pushToast("Could not remove address.", "error");
      return;
    }
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    pushToast("Address removed.");
  };

  const handleSignOut = async () => {
    await signOut();
    pushToast("Signed out successfully.");
    window.location.replace("/auth/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
        <div className="mx-auto max-w-5xl px-4">
          <div className="h-64 animate-pulse rounded-3xl bg-white/5" />
        </div>
      </div>
    );
  }

  if (supabaseEnabled && !user) {
    return (
      <div className="min-h-screen bg-[#07070B] pt-32 pb-24 flex items-center">
        <div className="mx-auto max-w-md px-4 text-center">
          <div className="rounded-[32px] border border-white/10 bg-[#0D0E15] p-10">
            <UserIcon className="mx-auto h-10 w-10 text-[#C8FF2E]" />
            <h1 className="mt-4 font-display text-3xl font-extrabold text-white">
              Sign in to view your account
            </h1>
            <p className="mt-2 text-sm text-white/60">
              Manage your profile, saved addresses, and track your VYORA orders.
            </p>
            <Link
              href="/auth/login?next=/account"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-7 py-3.5 font-heading text-sm font-extrabold text-[#070A05]"
            >
              Sign In / Email OTP <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (supabaseEnabled && user && !emailVerified) {
    return (
      <div className="min-h-screen bg-[#07070B] pt-32 pb-24 flex items-center">
        <div className="mx-auto max-w-md px-4 text-center">
          <div className="rounded-[32px] border border-amber-400/35 bg-[#0D0E15] p-10">
            <AlertTriangle className="mx-auto h-10 w-10 text-amber-300" />
            <h1 className="mt-4 font-display text-3xl font-extrabold text-white">
              Verify your email
            </h1>
            <p className="mt-2 text-sm text-white/65">
              Please verify <strong>{user.email}</strong> before accessing your customer dashboard and checkout.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <button
                onClick={handleResendVerification}
                disabled={resendingVerify}
                className="inline-flex items-center justify-center rounded-full bg-[#C8FF2E] px-6 py-3 font-heading text-sm font-extrabold text-[#070A05] cursor-pointer disabled:opacity-50"
              >
                {resendingVerify ? "Sending..." : "Resend Verification Email"}
              </button>
              <button
                onClick={handleSignOut}
                className="inline-flex items-center justify-center rounded-full border border-white/20 px-6 py-3 font-heading text-sm font-semibold text-white cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Account Header */}
        <div className="flex flex-col gap-6 rounded-[32px] border border-white/10 bg-[#0D0E15] p-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#C8FF2E]/15 text-[#C8FF2E]">
              <UserIcon className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  {profile?.fullName || (supabaseEnabled ? user?.email : "Demo Guest Account")}
                </h1>
                {supabaseEnabled && emailVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-heading font-bold uppercase tracking-wider text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> Verified
                  </span>
                )}
              </div>
              <p className="text-sm text-white/55">
                {user?.email || "Configure Supabase in .env.local for live customer accounts"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {isAdmin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-full border border-[#C8FF2E]/40 bg-[#C8FF2E]/10 px-5 py-2.5 text-xs font-heading font-bold text-[#C8FF2E] hover:bg-[#C8FF2E] hover:text-[#070A05] transition"
              >
                <Shield className="h-4 w-4" /> Admin Dashboard
              </Link>
            )}
            {supabaseEnabled && user && (
              <button
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs font-heading font-semibold text-white hover:border-white transition cursor-pointer"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 flex flex-wrap gap-2">
          {[
            { id: "orders", label: `Orders (${orders.length})`, icon: Package },
            { id: "profile", label: "Profile Details", icon: UserIcon },
            { id: "addresses", label: `Addresses (${addresses.length})`, icon: MapPin },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as typeof tab)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-heading text-xs font-bold transition cursor-pointer ${
                  active
                    ? "bg-[#C8FF2E] text-[#070A05]"
                    : "border border-white/15 bg-white/5 text-white/75 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Orders Tab */}
        {tab === "orders" && (
          <div className="mt-8">
            {dataLoading ? (
              <div className="h-40 animate-pulse rounded-3xl bg-white/5" />
            ) : orders.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-12 text-center">
                <p className="font-heading text-lg font-bold text-white">No orders yet</p>
                <p className="mt-1.5 text-sm text-white/55">
                  Stack your favourite VYORA flavours and place your first order.
                </p>
                <Link
                  href="/drinks"
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-6 py-3 text-sm font-heading font-bold text-[#070A05]"
                >
                  Order Your First Case <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const normalizedStatus =
                    order.status === "confirmed" ? "paid" : order.status;
                  const stepIdx = TRACK_STEPS.indexOf(
                    normalizedStatus as (typeof TRACK_STEPS)[number]
                  );
                  return (
                    <Link
                      key={order.id}
                      href={`/orders/${order.id}`}
                      className="block rounded-3xl border border-white/10 bg-[#0D0E15] p-6 transition hover:border-white/35"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-heading text-base font-bold text-white">
                              {order.orderNumber}
                            </span>
                            <span className="rounded-full bg-[#C8FF2E]/15 px-3 py-0.5 text-[10px] font-heading font-bold uppercase tracking-wider text-[#C8FF2E]">
                              {order.status.replace("_", " ")}
                            </span>
                            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] uppercase text-white/75">
                              Payment: {order.paymentStatus.replace("_", " ")}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-white/55">
                            {new Date(order.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}{" "}
                            · {order.items.length} line item(s)
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-heading text-lg font-extrabold text-white">
                            {formatInr(order.totalInr)}
                          </span>
                          <ArrowRight className="h-4 w-4 text-white/40" />
                        </div>
                      </div>

                      {/* Order Tracking Progress */}
                      {stepIdx >= 0 && (
                        <div className="mt-5 grid grid-cols-4 gap-2 pt-4 border-t border-white/10">
                          {TRACK_STEPS.map((step, i) => (
                            <div key={step} className="space-y-1.5">
                              <div
                                className={`h-1.5 rounded-full ${
                                  i <= stepIdx ? "bg-[#C8FF2E]" : "bg-white/10"
                                }`}
                              />
                              <p
                                className={`text-[10px] font-heading font-semibold uppercase tracking-wider ${
                                  i <= stepIdx ? "text-[#C8FF2E]" : "text-white/40"
                                }`}
                              >
                                {step}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Profile Edit Tab */}
        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-8 max-w-xl space-y-5 rounded-3xl border border-white/10 bg-[#0D0E15] p-7"
          >
            <h2 className="font-display text-2xl font-extrabold text-white">
              Personal Details
            </h2>
            <div>
              <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                Email Address (Read-only)
              </label>
              <input
                disabled
                type="email"
                value={user?.email || ""}
                className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white/60"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                Full Name
              </label>
              <input
                required
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white focus:border-[#C8FF2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                Mobile Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98200 12345"
                className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white focus:border-[#C8FF2E] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile || !supabaseEnabled}
              className="inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-7 py-3 font-heading text-sm font-extrabold text-[#070A05] hover:bg-white cursor-pointer disabled:opacity-50"
            >
              {savingProfile ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Changes
            </button>
          </form>
        )}

        {/* Saved Addresses Tab */}
        {tab === "addresses" && (
          <div className="mt-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-extrabold text-white">
                Delivery Addresses
              </h2>
              <button
                onClick={() => setShowAddrForm((p) => !p)}
                disabled={!supabaseEnabled}
                className="inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-5 py-2.5 font-heading text-xs font-extrabold text-[#070A05] cursor-pointer disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                {showAddrForm ? "Cancel" : "Add Address"}
              </button>
            </div>

            {showAddrForm && (
              <form
                onSubmit={handleAddAddress}
                className="grid gap-4 rounded-3xl border border-[#C8FF2E]/30 bg-[#0D0E15] p-6 sm:grid-cols-2"
              >
                <input
                  required
                  placeholder="Label (Home / Office)"
                  value={addrForm.label}
                  onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                  className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white"
                />
                <input
                  required
                  placeholder="Full Name"
                  value={addrForm.fullName}
                  onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                  className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white"
                />
                <input
                  required
                  placeholder="Mobile (+91 ...)"
                  value={addrForm.phone}
                  onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                  className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white"
                />
                <input
                  required
                  maxLength={6}
                  placeholder="6-digit PIN code"
                  value={addrForm.postalCode}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, postalCode: e.target.value.replace(/\D/g, "") })
                  }
                  className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white"
                />
                <input
                  required
                  placeholder="Street Address (Line 1)"
                  value={addrForm.line1}
                  onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                  className="sm:col-span-2 rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white"
                />
                <input
                  placeholder="Landmark (Optional)"
                  value={addrForm.line2}
                  onChange={(e) => setAddrForm({ ...addrForm, line2: e.target.value })}
                  className="sm:col-span-2 rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white"
                />
                <input
                  required
                  placeholder="City"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white"
                />
                <input
                  required
                  placeholder="State"
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white"
                />
                <label className="flex items-center gap-2 text-xs text-white/75">
                  <input
                    type="checkbox"
                    checked={addrForm.isDefault}
                    onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
                  />
                  Set as default delivery address
                </label>
                <button
                  type="submit"
                  disabled={savingAddr}
                  className="rounded-full bg-[#C8FF2E] py-2.5 font-heading text-xs font-extrabold text-[#070A05] cursor-pointer"
                >
                  {savingAddr ? "Saving..." : "Save Address"}
                </button>
              </form>
            )}

            {addresses.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-10 text-center text-sm text-white/55">
                {supabaseEnabled
                  ? "No saved addresses yet. Add one for faster 1-click checkout."
                  : "Connect Supabase to persist delivery addresses across sessions."}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="rounded-3xl border border-white/10 bg-[#0D0E15] p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 font-heading text-xs font-bold uppercase tracking-wider text-[#C8FF2E]">
                          <MapPin className="h-3.5 w-3.5" /> {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] uppercase text-white/75">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-3 font-semibold text-white">
                        {addr.fullName} · {addr.phone}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-white/65">
                        {addr.line1}
                        {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state} –{" "}
                        {addr.postalCode}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="mt-4 inline-flex items-center gap-1.5 self-start text-xs text-white/45 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
