import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Info, MapPin, Package, ShoppingBag } from "lucide-react";
import { DancingTeddy } from "@/components/home/DancingTeddy";
import { formatInr } from "@/lib/pricing";
import { isSupabaseConfigured } from "@/lib/config";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { getDemoDb } from "@/lib/store/localDemoStore";
import type { OrderRecord } from "@/types";

export const dynamic = "force-dynamic";

import { checkServerSession } from "@/lib/auth/serverAuth";

async function loadOrder(id: string): Promise<OrderRecord | null> {
  if (!isSupabaseConfigured()) {
    return getDemoDb().orders.find((o) => o.id === id) ?? null;
  }
  const session = await checkServerSession();
  if (!session.authenticated) return null;
  const client = session.isAdmin
    ? createSupabaseAdminClient()
    : await createSupabaseServerClient();
  if (!client) return null;
  const { data } = await client.from("orders").select("*").eq("id", id).maybeSingle();
  if (!data) return null;
  if (!session.isAdmin && data.user_id !== session.userId) return null;
  return {
    id: data.id,
    orderNumber: data.order_number,
    userId: data.user_id,
    customerEmail: data.customer_email,
    customerName: data.customer_name,
    status: data.status,
    paymentStatus: data.payment_status,
    paymentProvider: data.payment_provider,
    razorpayOrderId: data.razorpay_order_id,
    razorpayPaymentId: data.razorpay_payment_id,
    subtotalInr: data.subtotal_inr,
    shippingInr: data.shipping_inr,
    totalInr: data.total_inr,
    items: data.items ?? [],
    shippingAddress: data.shipping_address,
    notes: data.notes ?? undefined,
    createdAt: data.created_at,
  };
}

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await loadOrder(id);
  if (!order) {
    notFound();
  }

  const isDemo = order.paymentProvider === "demo" || order.paymentStatus === "demo_paid";

  return (
    <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[36px] border border-white/15 bg-[#0D0E15] p-8 sm:p-12">
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#C8FF2E]/15 text-[#C8FF2E]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <div className="hidden sm:block">
              <DancingTeddy mood="groove" greeting="Woohoo! Order locked 🌸" />
            </div>
          </div>

          <h1 className="mt-6 font-display text-3xl sm:text-5xl font-extrabold text-white">
            {isDemo ? "Demo Order Confirmed!" : "Order Confirmed!"}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-white/70">
            Order <strong className="text-white">{order.orderNumber}</strong> is locked in for{" "}
            <strong className="text-white">{order.customerName}</strong>.
          </p>

          {isDemo && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-xs text-amber-100">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>
                This order was processed in <strong>Demo Checkout Mode</strong>. No real payment was captured and no physical shipment will be dispatched.
              </span>
            </div>
          )}

          {/* Status row */}
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
              <p className="text-[10px] font-heading uppercase tracking-wider text-white/45">
                Order Status
              </p>
              <p className="mt-1 font-heading text-sm font-bold uppercase text-[#C8FF2E]">
                {order.status}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
              <p className="text-[10px] font-heading uppercase tracking-wider text-white/45">
                Payment
              </p>
              <p className="mt-1 font-heading text-sm font-bold uppercase text-white">
                {order.paymentStatus.replace("_", " ")}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
              <p className="text-[10px] font-heading uppercase tracking-wider text-white/45">
                Total Paid
              </p>
              <p className="mt-1 font-heading text-sm font-bold text-white">
                {formatInr(order.totalInr)}
              </p>
            </div>
          </div>

          {/* Items */}
          <div className="mt-8">
            <h2 className="flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-[0.2em] text-white/60">
              <ShoppingBag className="h-4 w-4" /> Items
            </h2>
            <ul className="mt-4 divide-y divide-white/10 rounded-2xl border border-white/10 bg-black/30 px-5">
              {order.items.map((item) => (
                <li
                  key={item.key}
                  className="flex flex-col gap-3 py-4 text-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    {item.creationImageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.creationImageUrl}
                        alt={item.creationName || "Studio creation"}
                        className="h-12 w-12 rounded-xl border border-white/20 object-cover"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-white">{item.name}</p>
                      <p className="text-xs text-white/50">
                        {item.packLabel} × {item.quantity}
                      </p>
                      {item.creationName && (
                        <p className="mt-0.5 text-[11px] font-semibold text-[#C8FF2E]">
                          ✨ Attached Creation: {item.creationName}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="font-heading font-bold text-white">
                    {formatInr(item.unitPriceInr * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Shipping */}
          <div className="mt-8 rounded-2xl border border-white/10 bg-black/30 p-5">
            <h2 className="flex items-center gap-2 font-heading text-xs font-bold uppercase tracking-[0.2em] text-white/55">
              <Package className="h-4 w-4" /> Shipping To
            </h2>
            <p className="mt-2 text-sm text-white/80">
              {order.shippingAddress.fullName} · {order.shippingAddress.phone}
            </p>
            <p className="mt-1 text-sm text-white/60">
              {order.shippingAddress.line1}
              {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ""},{" "}
              {order.shippingAddress.city}, {order.shippingAddress.state} –{" "}
              {order.shippingAddress.postalCode}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/track/${order.id}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-7 py-3.5 font-heading text-sm font-extrabold text-[#070A05] hover:bg-white transition"
            >
              <MapPin className="h-4 w-4" />
              Track Order
            </Link>
            <Link
              href="/drinks"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 font-heading text-sm font-semibold text-white hover:border-white transition"
            >
              Keep Exploring
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/account"
              className="inline-flex items-center rounded-full border border-white/20 px-6 py-3.5 font-heading text-sm font-semibold text-white hover:border-white transition"
            >
              View Order History
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
