"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { formatInr } from "@/lib/pricing";
import type { OrderRecord } from "@/types";

export default function TrackLandingPage() {
  const router = useRouter();
  const { user, emailVerified, loading, supabaseEnabled } = useAuth();
  const [orderInput, setOrderInput] = useState("");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    if (loading || !supabaseEnabled || !user || !emailVerified) return;
    setOrdersLoading(true);
    fetch("/api/orders")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.orders)) setOrders(data.orders);
      })
      .catch(() => {})
      .finally(() => setOrdersLoading(false));
  }, [loading, supabaseEnabled, user, emailVerified]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = orderInput.trim();
    if (!cleaned) return;
    router.push(`/track/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C8FF2E]/30 bg-[#C8FF2E]/10 px-4 py-1.5 text-[11px] font-heading font-bold uppercase tracking-[0.22em] text-[#C8FF2E]">
            <MapPin className="h-3.5 w-3.5" /> Google Maps &amp; Shiprocket Tracking
          </span>
          <h1 className="mt-5 font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white">
            Track Your Order
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-white/60">
            View courier hub scans, estimated delivery date, AWB details, and route checkpoints on an interactive map.
          </p>
        </div>

        {/* Lookup form + Demo preview CTA */}
        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleLookup}
            className="lg:col-span-7 flex flex-col justify-between gap-4 rounded-[28px] border border-white/10 bg-[#0D0E15] p-6 sm:p-7"
          >
            <div>
              <h2 className="font-heading text-lg font-bold text-white">
                Enter Order ID
              </h2>
              <p className="mt-1 text-xs text-white/55">
                Customers must be signed in to view private order tracking details.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  value={orderInput}
                  onChange={(e) => setOrderInput(e.target.value)}
                  placeholder="Paste your order ID or type demo-preview"
                  className="w-full rounded-full border border-white/15 bg-black/40 pl-11 pr-4 py-3 text-sm text-white focus:border-[#C8FF2E] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C8FF2E] px-7 py-3 font-heading text-xs font-extrabold text-[#070A05] hover:bg-white transition cursor-pointer"
              >
                Track <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          <div className="lg:col-span-5 flex flex-col justify-between rounded-[28px] border border-[#C8FF2E]/30 bg-gradient-to-br from-[#0D130A] to-[#0D0E15] p-6 sm:p-7">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-heading font-bold uppercase tracking-[0.2em] text-[#C8FF2E]">
                <Sparkles className="h-3.5 w-3.5" /> Local Preview Available
              </span>
              <h2 className="mt-2 font-heading text-lg font-bold text-white">
                Demo Shipment Preview
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-white/60">
                Preview the complete tracking experience with clearly labelled sample hub-scan checkpoints from Mumbai to Ahmedabad.
              </p>
            </div>
            <Link
              href="/track/demo-preview"
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-full border border-[#C8FF2E]/50 bg-[#C8FF2E]/10 px-6 py-3 font-heading text-xs font-extrabold text-[#C8FF2E] hover:bg-[#C8FF2E] hover:text-[#070A05] transition"
            >
              <Truck className="h-4 w-4" /> Open Demo Shipment
            </Link>
          </div>
        </div>

        {/* Customer orders list when authenticated */}
        <div className="mt-10 rounded-[28px] border border-white/10 bg-[#0D0E15] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-bold text-white">
              Your Recent Orders
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-white/50">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C8FF2E]" /> Private to your account
            </span>
          </div>

          {!user ? (
            <div className="mt-6 flex flex-col items-center rounded-2xl border border-white/10 bg-black/30 p-8 text-center">
              <Package className="h-8 w-8 text-white/40" />
              <p className="mt-3 text-sm text-white/70">
                Sign in to view and track your personal VYORA orders.
              </p>
              <Link
                href="/auth/login?next=/track"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 font-heading text-xs font-extrabold text-[#070A05] hover:bg-[#C8FF2E] transition"
              >
                Sign In <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : ordersLoading ? (
            <div className="mt-6 h-24 animate-pulse rounded-2xl bg-white/5" />
          ) : orders.length === 0 ? (
            <p className="mt-6 text-sm text-white/55">
              You have no orders yet. Try the Demo Shipment Preview above to explore the tracking page.
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/35 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-sm font-bold text-white">
                        {order.orderNumber}
                      </span>
                      <span className="rounded-full bg-[#C8FF2E]/15 px-2.5 py-0.5 text-[10px] font-heading font-bold uppercase text-[#C8FF2E]">
                        {order.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-white/50">
                      {formatInr(order.totalInr)} ·{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <Link
                    href={`/track/${order.id}`}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C8FF2E] px-5 py-2 font-heading text-xs font-extrabold text-[#070A05] hover:bg-white transition"
                  >
                    <MapPin className="h-3.5 w-3.5" /> Track Order
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* How Tracking Works */}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Order Confirmed",
              desc: "Once your payment verifies server-side, your order prepares for dispatch.",
              accent: "#C8FF2E",
            },
            {
              step: "02",
              title: "Courier & AWB Assigned",
              desc: "Shiprocket generates your real AWB tracking number and courier details.",
              accent: "#1FE4D4",
            },
            {
              step: "03",
              title: "Live Map & Hub Scans",
              desc: "Follow every verified pickup, transit scan, and delivery checkpoint honestly.",
              accent: "#FFE436",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6"
            >
              <span
                className="font-display text-2xl font-extrabold"
                style={{ color: item.accent }}
              >
                {item.step}
              </span>
              <h3 className="mt-2 font-heading text-base font-bold text-white">
                {item.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-white/60">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
