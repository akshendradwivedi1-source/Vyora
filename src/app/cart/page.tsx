"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatInr } from "@/lib/pricing";
import { SITE_CONFIG } from "@/lib/config";

export default function CartPage() {
  const { items, updateQuantity, removeItem, totals, hydrated } = useCart();

  return (
    <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
          Shopping Cart
        </h1>

        {!hydrated ? (
          <div className="mt-10 h-60 animate-pulse rounded-3xl bg-white/5" />
        ) : items.length === 0 ? (
          <div className="mt-12 rounded-[32px] border border-white/10 bg-[#0D0E15] p-16 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-white/35" />
            <h2 className="mt-4 font-heading text-2xl font-bold text-white">
              Your cart is empty
            </h2>
            <p className="mt-2 text-sm text-white/55">
              Explore our four sparkling botanical flavours and build your pack.
            </p>
            <Link
              href="/drinks"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-7 py-3.5 font-heading text-sm font-extrabold text-[#070A05] hover:bg-white transition"
            >
              Browse Drinks
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Items */}
            <div className="space-y-4 lg:col-span-8">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-[#0D0E15] p-5 sm:flex-row sm:items-center"
                >
                  <div
                    className="flex h-24 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 shadow-lg"
                    style={{
                      background: `linear-gradient(155deg, ${item.themePrimary}, ${item.themeSecondary})`,
                    }}
                  >
                    <span
                      className="font-display text-xs font-black tracking-widest"
                      style={{
                        color: item.themeSurface,
                        writingMode: "vertical-rl",
                        transform: "rotate(180deg)",
                      }}
                    >
                      VYORA
                    </span>
                  </div>

                  <div className="flex-1">
                    <Link
                      href={`/drinks/${item.slug}`}
                      className="font-heading text-lg font-bold text-white hover:text-[#C8FF2E]"
                    >
                      {item.name}
                    </Link>
                    <p className="text-sm text-white/55">
                      {item.packLabel} ({item.cansPerPack} {item.cansPerPack === 1 ? "can" : "cans"})
                    </p>
                    <p className="mt-1 text-xs text-white/45">
                      Unit price: {formatInr(item.unitPriceInr)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-6 sm:justify-end">
                    <div className="inline-flex items-center rounded-full border border-white/15 bg-black/40 p-1">
                      <button
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        className="p-2 text-white/70 hover:text-white cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center font-heading text-sm font-bold text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        className="p-2 text-white/70 hover:text-white cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[84px]">
                      <p className="font-heading text-lg font-extrabold text-white">
                        {formatInr(item.unitPriceInr * item.quantity)}
                      </p>
                    </div>

                    <button
                      onClick={() => removeItem(item.key)}
                      className="text-white/40 hover:text-rose-400 transition cursor-pointer"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <aside className="lg:col-span-4">
              <div className="sticky top-28 rounded-[32px] border border-white/15 bg-[#0D0E15] p-6">
                <h2 className="font-heading text-xl font-bold text-white">
                  Order Summary
                </h2>

                <div className="mt-4 flex items-center gap-2 rounded-2xl bg-white/5 px-4 py-3 text-xs text-white/80">
                  <Truck className="h-4 w-4 shrink-0 text-[#C8FF2E]" />
                  {totals.qualifiesForFreeShipping ? (
                    <span className="text-[#C8FF2E] font-semibold">
                      Free Pan-India shipping unlocked!
                    </span>
                  ) : (
                    <span>
                      Add {formatInr(totals.freeShippingRemainingInr)} more for free shipping (₹{SITE_CONFIG.freeShippingThresholdInr}+).
                    </span>
                  )}
                </div>

                <div className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between text-white/65">
                    <span>Total cans</span>
                    <span className="text-white">{totals.totalCans}</span>
                  </div>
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
                  <div className="flex justify-between border-t border-white/10 pt-3 font-heading text-lg font-extrabold text-white">
                    <span>Total</span>
                    <span>{formatInr(totals.totalInr)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] py-4 font-heading text-sm font-extrabold text-[#070A05] transition hover:bg-white"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
