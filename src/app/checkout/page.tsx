"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Lock,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/pricing";
import { isRazorpayClientConfigured } from "@/lib/config";
import { DancingTeddy } from "@/components/home/DancingTeddy";
import type { SavedAddress } from "@/types";
import type { UserCreation } from "@/types/studio";
import type { RewardRedemption } from "@/types/rewards";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totals, clearCart, hydrated } = useCart();
  const { user, profile, emailVerified, loading: authLoading, supabaseEnabled } = useAuth();
  const { pushToast } = useToast();

  const razorpayReady = isRazorpayClientConfigured();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [creations, setCreations] = useState<UserCreation[]>([]);
  const [selectedCreations, setSelectedCreations] = useState<Record<string, string>>({});
  const [availablePoints, setAvailablePoints] = useState<number>(0);
  const [activeCoupons, setActiveCoupons] = useState<RewardRedemption[]>([]);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    couponCode: string;
    rewardTitle: string;
    discountInr: number;
  } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [idempotencyKey] = useState(() =>
    `vyora-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  );

  useEffect(() => {
    if (user || profile) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || profile?.fullName || "",
        email: prev.email || user?.email || "",
        phone: prev.phone || profile?.phone || "",
      }));
    }
    if (supabaseEnabled && user && emailVerified) {
      fetch("/api/account/addresses")
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.addresses)) setSavedAddresses(d.addresses);
        })
        .catch(() => {});
      fetch("/api/studio/creations")
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.creations)) {
            setCreations(d.creations.filter((c: UserCreation) => c.attachToProduct));
          }
        })
        .catch(() => {});
      fetch("/api/rewards")
        .then((r) => r.json())
        .then((d) => {
          if (d.account) setAvailablePoints(Number(d.account.availablePoints || 0));
          if (Array.isArray(d.redemptions)) {
            setActiveCoupons(
              d.redemptions.filter((r: RewardRedemption) => r.status === "active")
            );
          }
        })
        .catch(() => {});
    }
  }, [user, profile, supabaseEnabled, emailVerified]);

  const applySavedAddress = (addr: SavedAddress) => {
    setForm((prev) => ({
      ...prev,
      fullName: addr.fullName,
      phone: addr.phone,
      line1: addr.line1,
      line2: addr.line2 ?? "",
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
    }));
  };

  const handleApplyCoupon = async (codeOverride?: string) => {
    const code = (codeOverride ?? couponInput).trim().toUpperCase();
    if (!code) return;
    setApplyingCoupon(true);
    setCouponError("");
    try {
      const res = await fetch("/api/rewards/validate-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          couponCode: code,
          subtotalInr: totals.subtotalInr,
          shippingInr: totals.shippingInr,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setCouponError(json.error || "Coupon could not be applied.");
        setAppliedCoupon(null);
        return;
      }
      setAppliedCoupon({
        couponCode: json.couponCode,
        rewardTitle: json.rewardTitle,
        discountInr: json.discountInr,
      });
      setCouponInput(json.couponCode);
      pushToast(`Coupon ${json.couponCode} applied (-₹${json.discountInr})!`);
    } finally {
      setApplyingCoupon(false);
    }
  };

  const finalPayableInr = Math.max(
    1,
    totals.totalInr - (appliedCoupon?.discountInr ?? 0)
  );

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const itemsWithCreations = items.map((it) => {
        const cid = selectedCreations[it.key];
        const cr = creations.find((c) => c.id === cid);
        return cr
          ? {
              ...it,
              creationId: cr.id,
              creationName: cr.creationName,
              creationImageUrl: cr.imageUrl,
            }
          : it;
      });

      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: itemsWithCreations,
          shippingAddress: {
            fullName: form.fullName,
            email: form.email,
            phone: form.phone,
            line1: form.line1,
            line2: form.line2,
            city: form.city,
            state: form.state,
            postalCode: form.postalCode,
          },
          notes: form.notes,
          couponCode: appliedCoupon?.couponCode || undefined,
          idempotencyKey,
          mode: razorpayReady ? "razorpay" : "demo",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not start checkout.");
        setSubmitting(false);
        return;
      }

      if (data.mode === "demo") {
        clearCart();
        pushToast("Demo order placed! No real payment was charged.");
        router.push(`/orders/${data.order.id}`);
        return;
      }

      // Live Razorpay checkout modal
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError("Failed to load Razorpay Checkout SDK. Please try again.");
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "VYORA Beverage Co.",
        description: `Order ${data.order.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: form.fullName,
          email: form.email,
          contact: form.phone,
        },
        theme: {
          color: "#C8FF2E",
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/payment/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: data.order.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok) {
            setError(verifyData.error || "Signature verification failed.");
            setSubmitting(false);
            return;
          }
          clearCart();
          pushToast("Payment verified! Order confirmed.");
          router.push(`/orders/${data.order.id}`);
        },
        modal: {
          ondismiss: async () => {
            await fetch("/api/payment/failure", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: data.order.id,
                reason: "cancelled",
                description: "Customer closed Razorpay checkout.",
              }),
            }).catch(() => {});
            setError("Payment was cancelled. You can retry checkout anytime — your cart is saved.");
            setSubmitting(false);
          },
        },
      });
      rzp.open();
    } catch {
      setError("Network error during checkout. Please try again.");
      setSubmitting(false);
    }
  };

  if (!hydrated || authLoading) {
    return (
      <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
        <div className="mx-auto max-w-5xl px-4">
          <div className="h-72 animate-pulse rounded-3xl bg-white/5" />
        </div>
      </div>
    );
  }

  // When Supabase is configured, require a signed-in AND email-verified user for checkout.
  // Shopping cart remains preserved in localStorage throughout login / OTP verification!
  if (supabaseEnabled && !user) {
    return (
      <div className="min-h-screen bg-[#07070B] pt-32 pb-24 flex items-center">
        <div className="mx-auto max-w-md px-4 text-center">
          <div className="rounded-[32px] border border-white/10 bg-[#0D0E15] p-10">
            <Lock className="mx-auto h-10 w-10 text-[#C8FF2E]" />
            <h1 className="mt-4 font-display text-3xl font-extrabold text-white">
              Sign in to checkout
            </h1>
            <p className="mt-2 text-sm text-white/60">
              Sign in with Password or instant 6-digit Email OTP. Your cart ({totals.totalCans}{" "}
              {totals.totalCans === 1 ? "can" : "cans"}) is safely saved.
            </p>
            <Link
              href="/auth/login?next=/checkout"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] px-7 py-3.5 font-heading text-sm font-extrabold text-[#070A05] hover:bg-white transition"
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
              Verify your email first
            </h1>
            <p className="mt-2 text-sm text-white/65">
              Unverified accounts cannot access checkout. Please verify <strong>{user.email}</strong> from your inbox and return here — your cart is preserved.
            </p>
            <Link
              href="/account"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] px-7 py-3.5 font-heading text-sm font-extrabold text-[#070A05]"
            >
              Go to Account <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <div className="rounded-[32px] border border-white/10 bg-[#0D0E15] p-12">
            <h1 className="font-display text-3xl font-extrabold text-white">
              Nothing to check out yet
            </h1>
            <p className="mt-2 text-sm text-white/60">
              Add a few chilled VYORA cans to your cart first.
            </p>
            <Link
              href="/drinks"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-7 py-3.5 font-heading text-sm font-extrabold text-[#070A05]"
            >
              Explore Drinks <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-xs font-heading font-semibold uppercase tracking-[0.2em] text-white/55 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Cart
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="mt-4 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
              Checkout
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-heading font-bold uppercase tracking-wider">
              <span className="rounded-full bg-[#C8FF2E] px-3 py-1 text-[#070A05]">1. Cart</span>
              <span className="text-white/35">→</span>
              <span className="rounded-full border border-[#C8FF2E] bg-[#C8FF2E]/15 px-3 py-1 text-[#C8FF2E]">2. Delivery &amp; Pay</span>
              <span className="text-white/35">→</span>
              <span className="rounded-full border border-white/15 px-3 py-1 text-white/45">3. Confirmation</span>
            </div>
          </div>
          <div className="hidden sm:block">
            <DancingTeddy mood="wave" greeting="Almost yours! ⚡" />
          </div>
        </div>

        {!razorpayReady && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-400/10 px-5 py-4 text-sm text-amber-100">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <div>
              <p className="font-heading font-bold">
                Demo Checkout Mode Active
              </p>
              <p className="mt-0.5 text-xs text-amber-100/80">
                Razorpay API keys are not configured in environment variables yet. Completing this form creates a clearly labelled demo order and charges <strong>₹0</strong>. Add `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET` to enable live Indian UPI/Card payments with server-side signature verification.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleCheckout} className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Shipping details */}
          <div className="space-y-6 rounded-[32px] border border-white/10 bg-[#0D0E15] p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-heading text-xl font-bold text-white">
              Shipping Details (India)
            </h2>

            {savedAddresses.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-heading font-bold uppercase tracking-wider text-white/50">
                  Saved Addresses
                </p>
                <div className="flex flex-wrap gap-2">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => applySavedAddress(addr)}
                      className="rounded-full border border-white/15 bg-black/40 px-4 py-1.5 text-xs font-semibold text-white/85 hover:border-[#C8FF2E] hover:text-[#C8FF2E] cursor-pointer transition"
                    >
                      {addr.label}: {addr.city} ({addr.postalCode})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Riya Sharma"
                  className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                  Email *
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="riya@domain.com"
                  className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                  Mobile Number *
                </label>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98200 12345"
                  className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                  Address Line 1 *
                </label>
                <input
                  required
                  type="text"
                  value={form.line1}
                  onChange={(e) => setForm({ ...form, line1: e.target.value })}
                  placeholder="Flat 402, Sea Breeze Residency, Bandra West"
                  className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                  Landmark / Line 2 (Optional)
                </label>
                <input
                  type="text"
                  value={form.line2}
                  onChange={(e) => setForm({ ...form, line2: e.target.value })}
                  placeholder="Near Pali Hill"
                  className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                  City *
                </label>
                <input
                  required
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Mumbai"
                  className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                  State *
                </label>
                <input
                  required
                  type="text"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  placeholder="Maharashtra"
                  className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                  PIN Code (6 digits) *
                </label>
                <input
                  required
                  type="text"
                  maxLength={6}
                  pattern="\d{6}"
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value.replace(/\D/g, "") })}
                  placeholder="400050"
                  className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                  Delivery Note
                </label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Leave with security"
                  className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                {error}
              </p>
            )}
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-5">
            <div className="sticky top-28 rounded-[32px] border border-white/15 bg-[#0D0E15] p-6 sm:p-8">
              <h2 className="font-heading text-xl font-bold text-white">
                Order Summary
              </h2>

              <ul className="mt-5 divide-y divide-white/10">
                {items.map((item) => {
                  const matchingCreations = creations.filter(
                    (c) => c.productId === item.productId || c.productId === item.slug
                  );
                  return (
                    <li key={item.key} className="py-3 text-sm space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className="h-9 w-6 shrink-0 rounded-md"
                            style={{
                              background: `linear-gradient(160deg, ${item.themePrimary}, ${item.themeSecondary})`,
                            }}
                          />
                          <div>
                            <p className="font-semibold text-white">{item.name}</p>
                            <p className="text-xs text-white/50">
                              {item.packLabel} × {item.quantity}
                            </p>
                          </div>
                        </div>
                        <span className="font-heading font-bold text-white">
                          {formatInr(item.unitPriceInr * item.quantity)}
                        </span>
                      </div>
                      {matchingCreations.length > 0 && (
                        <div className="rounded-xl border border-white/10 bg-black/35 p-2.5 text-xs">
                          <label className="block text-[10px] font-heading font-bold uppercase tracking-wider text-[#C8FF2E]">
                            Attach Photo Studio Creation (Optional Memory Tag)
                          </label>
                          <select
                            value={selectedCreations[item.key] || ""}
                            onChange={(e) =>
                              setSelectedCreations((prev) => ({
                                ...prev,
                                [item.key]: e.target.value,
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white"
                          >
                            <option value="">None</option>
                            {matchingCreations.map((mc) => (
                              <option key={mc.id} value={mc.id}>
                                {mc.creationName}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              {/* VYORA Rewards & Coupon */}
              <div className="mt-5 rounded-2xl border border-[#C8FF2E]/25 bg-black/40 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-heading font-bold uppercase tracking-wider text-[#C8FF2E]">
                    VYORA Rewards
                  </span>
                  <span className="text-white/75">
                    Balance: <strong>{availablePoints.toLocaleString()} pts</strong>
                  </span>
                </div>

                {activeCoupons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {activeCoupons.slice(0, 3).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleApplyCoupon(c.couponCode)}
                        className="rounded-full border border-[#C8FF2E]/40 bg-[#C8FF2E]/10 px-2.5 py-1 text-[10px] font-heading font-bold text-[#C8FF2E] hover:bg-[#C8FF2E] hover:text-[#070A05] cursor-pointer"
                      >
                        Apply {c.couponCode}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Reward coupon code (e.g. VYORA-...)"
                    className="flex-1 rounded-full border border-white/15 bg-black/50 px-3.5 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#C8FF2E] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={applyingCoupon}
                    onClick={() => handleApplyCoupon()}
                    className="rounded-full bg-white/15 px-4 py-2 text-xs font-heading font-bold text-white hover:bg-[#C8FF2E] hover:text-[#070A05] cursor-pointer"
                  >
                    {applyingCoupon ? "..." : "Apply"}
                  </button>
                </div>

                {couponError && (
                  <p className="text-xs text-rose-400">{couponError}</p>
                )}
                {appliedCoupon && (
                  <div className="flex items-center justify-between text-xs text-emerald-300">
                    <span>
                      Applied {appliedCoupon.couponCode} ({appliedCoupon.rewardTitle})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedCoupon(null);
                        setCouponInput("");
                      }}
                      className="underline text-white/60 hover:text-white cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-sm">
                <div className="flex justify-between text-white/65">
                  <span>Subtotal</span>
                  <span className="text-white">{formatInr(totals.subtotalInr)}</span>
                </div>
                <div className="flex justify-between text-white/65">
                  <span>Shipping</span>
                  <span className={totals.shippingInr === 0 ? "text-[#C8FF2E] font-semibold" : "text-white"}>
                    {totals.shippingInr === 0 ? "FREE" : formatInr(totals.shippingInr)}
                  </span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-[#C8FF2E] font-semibold">
                    <span>Reward Discount ({appliedCoupon.couponCode})</span>
                    <span>−{formatInr(appliedCoupon.discountInr)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-white/10 pt-3 font-heading text-xl font-extrabold text-white">
                  <span>Total (INR)</span>
                  <span>{formatInr(finalPayableInr)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] py-4 font-heading text-sm sm:text-base font-extrabold text-[#070A05] transition hover:bg-white cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Processing...
                  </>
                ) : razorpayReady ? (
                  <>
                    <Lock className="h-4 w-4" /> Pay {formatInr(finalPayableInr)} with Razorpay
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Place Demo Order ({formatInr(finalPayableInr)})
                  </>
                )}
              </button>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-white/45">
                <ShieldCheck className="h-4 w-4 text-[#C8FF2E]" />
                {razorpayReady
                  ? "Verified server-side with HMAC-SHA256 signature"
                  : "Demo order mode — no real money is charged"}
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
