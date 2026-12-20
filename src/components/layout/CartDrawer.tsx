"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatInr } from "@/lib/pricing";
import { SITE_CONFIG } from "@/lib/config";

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, totals } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed inset-y-0 right-0 z-[80] flex w-full max-w-md flex-col border-l border-white/10 bg-[#0B0C12] shadow-2xl"
            aria-label="Shopping cart"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#C8FF2E]" />
                <h2 className="font-heading text-lg font-bold text-white">
                  Your Stash{" "}
                  <span className="text-sm font-normal text-white/50">
                    ({totals.totalCans} {totals.totalCans === 1 ? "can" : "cans"})
                  </span>
                </h2>
              </div>
              <button
                onClick={closeCart}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-white/70 transition hover:bg-white/15 hover:text-white cursor-pointer"
                aria-label="Close cart"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free shipping bar */}
            <div className="border-b border-white/10 bg-white/[0.03] px-6 py-3.5">
              <div className="mb-2 flex items-center gap-2 text-xs text-white/80">
                <Truck className="h-3.5 w-3.5 text-[#C8FF2E]" />
                {totals.qualifiesForFreeShipping && items.length > 0 ? (
                  <span>
                    Unlocked <strong className="text-[#C8FF2E]">FREE Pan-India shipping</strong>
                  </span>
                ) : (
                  <span>
                    Add{" "}
                    <strong className="text-white">
                      {formatInr(
                        items.length === 0
                          ? SITE_CONFIG.freeShippingThresholdInr
                          : totals.freeShippingRemainingInr
                      )}
                    </strong>{" "}
                    more for free shipping
                  </span>
                )}
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={false}
                  animate={{ width: `${totals.freeShippingProgress}%` }}
                  transition={{ duration: 0.35 }}
                  className="h-full rounded-full bg-gradient-to-r from-[#C8FF2E] to-[#00E5FF]"
                />
              </div>
            </div>

            {/* Items list */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/5">
                    <ShoppingBag className="h-7 w-7 text-white/40" />
                  </div>
                  <p className="font-heading text-lg font-bold text-white">
                    Your cooler is empty
                  </p>
                  <p className="mt-1.5 max-w-xs text-sm text-white/55">
                    Stack your favourite VYORA flavours and chill them down before your next big sprint.
                  </p>
                  <Link
                    href="/drinks"
                    onClick={closeCart}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-6 py-3 text-sm font-heading font-bold text-[#070A05] transition hover:bg-white"
                  >
                    Explore Drinks
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => (
                    <li
                      key={item.key}
                      className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
                    >
                      {/* Flavor swatch mini-can */}
                      <div
                        className="flex h-20 w-14 shrink-0 items-center justify-center rounded-xl border border-white/20 shadow-lg"
                        style={{
                          background: `linear-gradient(155deg, ${item.themePrimary}, ${item.themeSecondary})`,
                        }}
                      >
                        <span
                          className="font-display text-[10px] font-black tracking-widest"
                          style={{
                            color: item.themeSurface,
                            writingMode: "vertical-rl",
                            transform: "rotate(180deg)",
                          }}
                        >
                          VYORA
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              href={`/drinks/${item.slug}`}
                              onClick={closeCart}
                              className="font-heading text-sm font-bold text-white hover:text-[#C8FF2E]"
                            >
                              {item.name}
                            </Link>
                            <p className="text-xs text-white/55">{item.packLabel}</p>
                          </div>
                          <button
                            onClick={() => removeItem(item.key)}
                            className="text-white/40 transition hover:text-[#FF4D6D] cursor-pointer"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-white/15 bg-black/40">
                            <button
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              className="p-1.5 text-white/70 hover:text-white cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-7 text-center text-xs font-bold text-white">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              className="p-1.5 text-white/70 hover:text-white cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="font-heading text-sm font-bold text-white">
                            {formatInr(item.unitPriceInr * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-white/10 bg-[#07070B] px-6 py-5">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-white/65">
                    <span>Subtotal</span>
                    <span className="text-white font-medium">
                      {formatInr(totals.subtotalInr)}
                    </span>
                  </div>
                  <div className="flex justify-between text-white/65">
                    <span>Shipping</span>
                    <span className={totals.shippingInr === 0 ? "text-[#C8FF2E] font-semibold" : "text-white"}>
                      {totals.shippingInr === 0 ? "FREE" : formatInr(totals.shippingInr)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2.5 text-base font-heading font-bold text-white">
                    <span>Total (incl. taxes)</span>
                    <span>{formatInr(totals.totalInr)}</span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2.5">
                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] py-3.5 text-sm font-heading font-bold text-[#070A05] transition hover:bg-white"
                  >
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/cart"
                    onClick={closeCart}
                    className="flex w-full items-center justify-center rounded-full border border-white/15 py-2.5 text-xs font-semibold text-white/80 transition hover:border-white/40 hover:text-white"
                  >
                    View Full Cart
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
