"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Leaf,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { CanFallback2D } from "@/components/3d/CanFallback2D";
import { FlavorFruitIllustration } from "@/components/home/FunkyGraphics";
import { DancingTeddy } from "@/components/home/DancingTeddy";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/pricing";
import type { Product } from "@/types";

const CanCanvas = dynamic(
  () => import("@/components/3d/CanCanvas").then((mod) => mod.CanCanvas),
  { ssr: false, loading: () => null }
);

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
}

export function ProductDetailClient({ product, related }: ProductDetailClientProps) {
  const [packId, setPackId] = useState<"single" | "pack-4" | "pack-12">(
    product.packs[1]?.id ?? product.packs[0]?.id ?? "single"
  );
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [burst, setBurst] = useState(0);

  const { addItem } = useCart();
  const { pushToast } = useToast();

  const activePack =
    product.packs.find((p) => p.id === packId) ?? product.packs[0];

  const handleAdd = () => {
    const ok = addItem(product, activePack, qty);
    if (!ok) return;
    pushToast(`Added ${qty} × ${product.name} (${activePack.label}) to cart.`);
    setAdded(true);
    setBurst((b) => b + 1);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div
      className="min-h-screen pt-24 pb-24 transition-colors duration-700"
      style={{
        background: `radial-gradient(circle at 22% 20%, ${product.theme.primary}30 0%, ${product.theme.surface} 40%, #07070B 100%)`,
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <Link
          href="/drinks"
          className="inline-flex items-center gap-2 text-xs font-heading font-semibold uppercase tracking-[0.2em] text-white/60 transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Our Drinks
        </Link>

        {/* Main hero grid */}
        <div className="mt-8 grid items-center gap-12 lg:grid-cols-12">
          {/* Interactive 3D Can */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-[36px] border border-white/15 bg-black/25 backdrop-blur-sm">
              <div className="pointer-events-none absolute left-5 top-5 z-20 animate-wiggle">
                <FlavorFruitIllustration slug={product.slug} className="w-16 h-16 drop-shadow-[2px_3px_0px_#0F3526]" />
              </div>
              <div className="hidden sm:block absolute right-4 top-4 z-20">
                <DancingTeddy mood="groove" greeting="Fresh & cold! 🧊" />
              </div>
              <div className="h-[400px] sm:h-[500px] lg:h-[560px] flex items-center justify-center">
                <CanCanvas
                  product={product}
                  className="h-full w-full"
                  canScale={0.92}
                  showOrbits
                  showSparkles
                  spinSpeed={0.34}
                  fallbackSize="lg"
                />
              </div>
              <div className="pointer-events-none sr-only">
                <CanFallback2D product={product} size="lg" />
              </div>
              <span className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-black/45 px-4 py-1 text-[10px] font-heading font-semibold uppercase tracking-[0.22em] text-white/65">
                Drag to inspect 360°
              </span>
            </div>
          </div>

          {/* Purchase panel */}
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="rounded-full px-3.5 py-1 text-[11px] font-heading font-bold uppercase tracking-[0.2em]"
                style={{
                  backgroundColor: `${product.theme.primary}22`,
                  color: product.theme.primary,
                }}
              >
                {product.theme.badgeText}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-white/80">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)} ({product.reviewCount} ratings)
              </span>
              {product.stock > 0 ? (
                <span className="text-xs font-semibold text-emerald-400">
                  In stock ({product.stock} cans)
                </span>
              ) : (
                <span className="text-xs font-semibold text-rose-400">Out of stock</span>
              )}
            </div>

            <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[0.98] tracking-tight text-white">
              {product.name}
            </h1>

            <p className="mt-3 font-heading text-lg text-white/80">
              {product.tagline}
            </p>

            <p className="mt-5 text-sm sm:text-base leading-relaxed text-white/68">
              {product.description}
            </p>

            {/* Quick macro badges */}
            <div className="mt-6 grid grid-cols-4 gap-2.5">
              {[
                { label: "Caffeine", value: `${product.caffeineMg}mg` },
                { label: "Sugar", value: `${product.sugarGrams}g` },
                { label: "Calories", value: `${product.calories}` },
                { label: "Volume", value: `${product.volumeMl}ml` },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-black/35 py-3 text-center"
                >
                  <p
                    className="font-heading text-lg font-extrabold"
                    style={{ color: product.theme.primary }}
                  >
                    {stat.value}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-white/50">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Pack Selector */}
            <div className="mt-8">
              <p className="mb-3 text-xs font-heading font-bold uppercase tracking-[0.2em] text-white/55">
                Choose Pack
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {product.packs.map((pack) => {
                  const selected = pack.id === activePack.id;
                  return (
                    <button
                      key={pack.id}
                      onClick={() => setPackId(pack.id)}
                      className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                        selected
                          ? "border-white bg-white/15 shadow-lg"
                          : "border-white/15 bg-black/35 hover:border-white/40"
                      }`}
                    >
                      <p className="font-heading text-sm font-bold text-white">
                        {pack.label}
                      </p>
                      <p
                        className="mt-1 font-heading text-xl font-extrabold"
                        style={{ color: product.theme.primary }}
                      >
                        {formatInr(pack.priceInr)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-white/55">
                        {pack.savingsLabel ??
                          `${formatInr(Math.round(pack.priceInr / pack.quantity))} / can`}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Add CTA */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center rounded-full border border-white/20 bg-black/40 p-1">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-10 text-center font-heading text-base font-bold text-white">
                  {qty}
                </span>
                <button
                  onClick={() => setQty((q) => Math.min(24, q + 1))}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="relative flex-1 min-w-[220px]">
                <AnimatePresence>
                  {burst > 0 && added && (
                    <motion.span
                      key={burst}
                      initial={{ opacity: 1, scale: 0.6, y: 0 }}
                      animate={{ opacity: 0, scale: 1.8, y: -32 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.7 }}
                      className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 text-lg"
                    >
                      🌸✨💖
                    </motion.span>
                  )}
                </AnimatePresence>
                <motion.button
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleAdd}
                  disabled={product.stock === 0}
                  className="w-full inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 font-heading text-base font-extrabold transition cursor-pointer disabled:opacity-50"
                  style={{
                    backgroundColor: product.theme.primary,
                    color: product.theme.textOnPrimary,
                    boxShadow: `0 0 38px ${product.theme.glow}`,
                  }}
                >
                  {added ? (
                    <>
                      <Check className="h-5 w-5" /> Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-5 w-5" />
                      Add to Cart · {formatInr(activePack.priceInr * qty)}
                    </>
                  )}
                </motion.button>
              </div>
            </div>

            {/* Trust strip */}
            <div className="mt-7 grid grid-cols-3 gap-3 border-t border-white/10 pt-6 text-xs text-white/65">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0" style={{ color: product.theme.primary }} />
                <span>Free delivery ₹599+</span>
              </div>
              <div className="flex items-center gap-2">
                <Leaf className="h-4 w-4 shrink-0" style={{ color: product.theme.primary }} />
                <span>100% Plant Caffeine</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: product.theme.primary }} />
                <span>Secure Razorpay</span>
              </div>
            </div>
          </div>
        </div>

        {/* Ingredients + Nutrition facts */}
        <div className="mt-20 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-extrabold text-white">
              What’s inside the can
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {product.ingredients.map((ing) => (
                <div
                  key={ing.name}
                  className="rounded-3xl border border-white/10 bg-black/35 p-5"
                >
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4" style={{ color: ing.accent }} />
                    <h3 className="font-heading text-base font-bold text-white">
                      {ing.name}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-white/65">
                    {ing.benefit}
                  </p>
                  <p className="mt-3 text-[10px] font-heading font-semibold uppercase tracking-[0.18em] text-white/40">
                    {ing.origin}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-black/45 p-6">
              <h2 className="font-display text-2xl font-extrabold text-white">
                Nutrition Facts
              </h2>
              <p className="mt-1 text-xs text-white/50">
                Per {product.volumeMl}ml chilled can
              </p>
              <div className="mt-5 divide-y divide-white/10">
                {product.nutrition.map((row) => (
                  <div key={row.label} className="flex items-center justify-between py-3 text-sm">
                    <span className="text-white/75">{row.label}</span>
                    <span className="font-heading font-bold text-white">
                      {row.value}{" "}
                      <span className="text-xs font-normal text-white/50">
                        {row.unit}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Related drinks */}
        <div className="mt-24">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              Try another frequency
            </h2>
            <Link
              href="/drinks"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-heading font-semibold text-white/75 hover:text-[#C8FF2E]"
            >
              All flavours <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/drinks/${item.slug}`}
                className="group flex items-center gap-5 rounded-3xl border border-white/10 bg-[#0D0E15] p-5 transition hover:border-white/35"
              >
                <div className="w-20 shrink-0">
                  <CanFallback2D product={item} size="sm" className="!h-32" />
                </div>
                <div>
                  <span
                    className="text-[10px] font-heading font-bold uppercase tracking-[0.2em]"
                    style={{ color: item.theme.primary }}
                  >
                    {item.category}
                  </span>
                  <h3 className="mt-1 font-heading text-lg font-bold text-white group-hover:text-[#C8FF2E]">
                    {item.shortName}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-white/55">
                    {item.tagline}
                  </p>
                  <p className="mt-3 font-heading text-sm font-extrabold text-white">
                    {formatInr(item.priceInr)} / can
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
