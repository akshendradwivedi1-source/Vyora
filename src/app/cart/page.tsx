"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/ui/Toast";
import { DancingTeddy } from "@/components/home/DancingTeddy";
import { INITIAL_PRODUCTS } from "@/lib/products";
import { formatInr } from "@/lib/pricing";
import { SITE_CONFIG } from "@/lib/config";

export default function CartPage() {
  const { items, updateQuantity, removeItem, addItem, totals, hydrated } = useCart();
  const { pushToast } = useToast();

  return (
    <div className="min-h-screen bg-[#FFF9EE] pt-32 pb-24 text-[#0F3526] funky-dots">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-block rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] funky-shadow-sm -rotate-1">
              Your Stash
            </span>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0F3526]">
              Shopping Cart
            </h1>
          </div>
          {hydrated && items.length > 0 && (
            <DancingTeddy mood="groove" greeting="Great picks! ✨" />
          )}
        </div>

        {!hydrated ? (
          <div className="mt-10 h-60 animate-pulse rounded-3xl bg-[#0F3526]/10" />
        ) : items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-12 rounded-[36px] border-[3px] border-[#0F3526] bg-white p-12 sm:p-16 text-center funky-shadow-lg"
          >
            <div className="flex justify-center">
              <DancingTeddy mood="wave" greeting="Fill me up! 🍊" />
            </div>
            <ShoppingBag className="mx-auto mt-4 h-9 w-9 text-[#FF6B1A]" />
            <h2 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-[#0F3526]">
              Your cart is empty
            </h2>
            <p className="mt-2 text-sm font-medium text-[#0F3526]/65">
              Explore our four sparkling botanical flavours and build your pack.
            </p>
            <Link
              href="/drinks"
              className="mt-7 inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] px-7 py-3.5 font-heading text-sm font-extrabold text-[#0F3526] funky-shadow-sm hover:bg-[#FFE436] transition"
            >
              Browse Drinks
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Items */}
            <div className="space-y-4 lg:col-span-8">
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div
                    key={item.key}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    className="flex flex-col gap-5 rounded-[28px] border-[3px] border-[#0F3526] bg-white p-5 funky-shadow sm:flex-row sm:items-center"
                  >
                    <div
                      className="flex h-24 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-[#0F3526]"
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
                        className="font-display text-lg font-extrabold text-[#0F3526] hover:text-[#FF6B1A]"
                      >
                        {item.name}
                      </Link>
                      <p className="text-sm font-medium text-[#0F3526]/65">
                        {item.packLabel} ({item.cansPerPack} {item.cansPerPack === 1 ? "can" : "cans"})
                      </p>
                      <p className="mt-1 text-xs font-bold text-[#0F3526]/50">
                        Unit price: {formatInr(item.unitPriceInr)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-6 sm:justify-end">
                      <div className="inline-flex items-center rounded-full border-2 border-[#0F3526] bg-[#FAF1DE] p-1">
                        <button
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          className="p-2 text-[#0F3526] hover:text-[#FF6B1A] cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center font-heading text-sm font-extrabold text-[#0F3526]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="p-2 text-[#0F3526] hover:text-[#FF6B1A] cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right min-w-[84px]">
                        <p className="font-display text-lg font-extrabold text-[#0F3526]">
                          {formatInr(item.unitPriceInr * item.quantity)}
                        </p>
                      </div>

                      <button
                        onClick={() => removeItem(item.key)}
                        className="text-[#0F3526]/45 hover:text-rose-600 transition cursor-pointer"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Summary */}
            <aside className="lg:col-span-4">
              <div className="sticky top-28 rounded-[32px] border-[3px] border-[#0F3526] bg-white p-6 funky-shadow-lg">
                <h2 className="font-display text-2xl font-extrabold text-[#0F3526]">
                  Order Summary
                </h2>

                <div className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-[#0F3526] bg-[#C8FF2E] px-4 py-3 text-xs font-bold text-[#0F3526]">
                  <Truck className="h-4 w-4 shrink-0" />
                  {totals.qualifiesForFreeShipping ? (
                    <span>Free Pan-India shipping unlocked! 🎉</span>
                  ) : (
                    <span>
                      Add {formatInr(totals.freeShippingRemainingInr)} more for free shipping (₹{SITE_CONFIG.freeShippingThresholdInr}+).
                    </span>
                  )}
                </div>

                <div className="mt-6 space-y-3 text-sm font-medium">
                  <div className="flex justify-between text-[#0F3526]/70">
                    <span>Total cans</span>
                    <span className="font-bold text-[#0F3526]">{totals.totalCans}</span>
                  </div>
                  <div className="flex justify-between text-[#0F3526]/70">
                    <span>Subtotal</span>
                    <span className="font-bold text-[#0F3526]">{formatInr(totals.subtotalInr)}</span>
                  </div>
                  <div className="flex justify-between text-[#0F3526]/70">
                    <span>Shipping</span>
                    <span className="font-extrabold text-[#0F3526]">
                      {totals.shippingInr === 0 ? "FREE" : formatInr(totals.shippingInr)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t-2 border-[#0F3526]/15 pt-3 font-display text-xl font-extrabold text-[#0F3526]">
                    <span>Total</span>
                    <span>{formatInr(totals.totalInr)}</span>
                  </div>
                </div>

                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    href="/checkout"
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#0F3526] py-4 font-heading text-sm font-extrabold text-[#C8FF2E] funky-shadow-sm transition hover:bg-[#FF6B1A] hover:text-[#FFF9EE]"
                  >
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </motion.div>
              </div>
            </aside>
          </div>
        )}

        {/* Complete Your Pack (real catalogue products) */}
        <section className="mt-16 rounded-[36px] border-[3px] border-[#0F3526] bg-white p-6 sm:p-8 funky-shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#0F3526]">
                Complete Your Pack
              </h2>
              <p className="text-xs font-medium text-[#0F3526]/65">
                Quick-add another VYORA flavour to hit free shipping (₹{SITE_CONFIG.freeShippingThresholdInr}+).
              </p>
            </div>
            <Link
              href="/drinks"
              className="text-xs font-heading font-extrabold underline hover:text-[#FF6B1A]"
            >
              View full catalogue →
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {INITIAL_PRODUCTS.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE] p-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="h-10 w-7 shrink-0 rounded-lg border border-[#0F3526]"
                    style={{
                      background: `linear-gradient(155deg, ${p.theme.primary}, ${p.theme.secondary})`,
                    }}
                  />
                  <div className="min-w-0">
                    <p className="truncate font-heading text-xs font-extrabold">{p.shortName}</p>
                    <p className="text-[11px] font-bold text-[#0F3526]/60">{formatInr(p.priceInr)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const ok = addItem(p, p.packs[0], 1);
                    if (ok) pushToast(`${p.shortName} added to cart!`);
                  }}
                  className="shrink-0 rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] px-3 py-1 text-[11px] font-heading font-extrabold hover:bg-[#FFE436] cursor-pointer"
                >
                  + Add
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Shipping & Quality Guarantees */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Free Shipping ₹599+", desc: "Fast Pan-India delivery across pincodes.", bg: "#C8FF2E" },
            { title: "24–48h Dispatch", desc: "Tracked via Shiprocket & Google Maps.", bg: "#1FE4D4" },
            { title: "Secure Razorpay", desc: "Server-verified UPI, Card & Netbanking.", bg: "#FFE436" },
            { title: "100% Recyclable", desc: "Slim 330ml brushed aluminum cans.", bg: "#FFB8D9" },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border-2 border-[#0F3526] p-5 funky-shadow-sm"
              style={{ backgroundColor: item.bg }}
            >
              <p className="font-display text-base font-extrabold text-[#0F3526]">{item.title}</p>
              <p className="mt-1 text-xs font-medium text-[#0F3526]/80">{item.desc}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
