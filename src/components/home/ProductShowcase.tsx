"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, ShoppingBag, Sparkles, Star } from "lucide-react";
import { CanFallback2D } from "@/components/3d/CanFallback2D";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/pricing";
import type { Product } from "@/types";

const CanCanvas = dynamic(
  () => import("@/components/3d/CanCanvas").then((mod) => mod.CanCanvas),
  { ssr: false, loading: () => null }
);

interface ProductShowcaseProps {
  products: Product[];
}

export function ProductShowcase({ products }: ProductShowcaseProps) {
  const [selectedSlug, setSelectedSlug] = useState(products[0]?.slug ?? "");
  const [selectedPackId, setSelectedPackId] = useState<"single" | "pack-4" | "pack-12">("pack-4");
  const [justAdded, setJustAdded] = useState(false);

  const { addItem } = useCart();
  const { pushToast } = useToast();

  const active =
    products.find((p) => p.slug === selectedSlug) ?? products[0];

  if (!active) return null;

  const activePack =
    active.packs.find((pk) => pk.id === selectedPackId) ?? active.packs[0];

  const handleStageBuy = () => {
    const added = addItem(active, activePack, 1);
    if (!added) return;
    pushToast(`${active.name} (${activePack.label}) added to your cart.`);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <section id="showcase" className="relative scroll-mt-20 overflow-hidden bg-[#07070B]">
      {/* Kinetic flavor marquee banner */}
      <div className="overflow-hidden border-y border-white/10 bg-[#C8FF2E] py-3.5 text-[#070A05]">
        <div className="animate-marquee flex items-center gap-10 font-display text-sm sm:text-base font-extrabold uppercase tracking-[0.2em]">
          {[...Array(2)].map((_, copyIdx) => (
            <div key={copyIdx} className="flex items-center gap-10">
              <span>Zero Added Sugar</span>
              <span>✦</span>
              <span>Botanical Caffeine</span>
              <span>✦</span>
              <span>L-Theanine Focus</span>
              <span>✦</span>
              <span>Crafted in India</span>
              <span>✦</span>
              <span>100% Recyclable Aluminum</span>
              <span>✦</span>
              <span>Cold-Sparkling Refreshment</span>
              <span>✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* 4-Product Lineup Cards */}
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-heading font-bold uppercase tracking-[0.24em] text-[#C8FF2E]">
              <Sparkles className="h-3.5 w-3.5" /> The Signature Lineup
            </span>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white">
              Four moods.{" "}
              <span className="text-white/45">One clean spark.</span>
            </h2>
          </div>
          <Link
            href="/drinks"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-heading font-semibold text-white transition hover:border-[#C8FF2E] hover:text-[#C8FF2E]"
          >
            View Full Catalogue
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const isSelected = product.slug === active.slug;
            return (
              <motion.div
                key={product.id}
                whileHover={{ y: -6 }}
                transition={{ duration: 0.28 }}
                onClick={() => setSelectedSlug(product.slug)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedSlug(product.slug);
                  }
                }}
                className={`group relative flex flex-col overflow-hidden rounded-[28px] border p-5 transition-all duration-500 cursor-pointer ${
                  isSelected
                    ? "border-white/70 shadow-2xl"
                    : "border-white/10 hover:border-white/30"
                }`}
                style={{
                  background: `linear-gradient(165deg, ${product.theme.surface} 0%, #090A0F 100%)`,
                  boxShadow: isSelected ? `0 20px 60px ${product.theme.glow}` : undefined,
                }}
              >
                {/* Glow */}
                <div
                  className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full blur-3xl opacity-45 transition-opacity group-hover:opacity-75"
                  style={{ backgroundColor: product.theme.primary }}
                />

                <div className="relative z-10 flex items-center justify-between">
                  <span
                    className="rounded-full px-3 py-1 text-[10px] font-heading font-bold uppercase tracking-[0.18em]"
                    style={{
                      backgroundColor: `${product.theme.primary}22`,
                      color: product.theme.primary,
                    }}
                  >
                    {product.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-white/80">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {product.rating.toFixed(1)}
                  </span>
                </div>

                {/* Stylized Can preview — balanced & centered */}
                <div className="relative z-10 my-5 flex h-44 w-full items-center justify-center">
                  <CanFallback2D product={product} size="sm" />
                </div>

                <div className="relative z-10 mt-auto">
                  <h3 className="font-heading text-xl font-bold text-white">
                    {product.shortName}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/60">
                    {product.tagline}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                    <div>
                      <span className="font-heading text-lg font-extrabold text-white">
                        {formatInr(product.priceInr)}
                      </span>
                      <span className="ml-1 text-[11px] text-white/45">/ can</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const added = addItem(product, product.packs[0], 1);
                        if (added) {
                          pushToast(`${product.name} added to cart.`);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-heading font-bold transition hover:scale-105 cursor-pointer"
                      style={{
                        backgroundColor: product.theme.primary,
                        color: product.theme.textOnPrimary,
                      }}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Interactive Product Experience Stage (color-shifting 3D spotlight) */}
      <div
        className="relative overflow-hidden border-y border-white/10 py-20 lg:py-28 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 28% 50%, ${active.theme.primary}38 0%, ${active.theme.surface} 46%, ${active.theme.surfaceDeep} 100%)`,
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Flavor selector bar */}
          <div className="mb-12 flex flex-wrap items-center justify-center gap-2.5">
            {products.map((product) => {
              const isSelected = product.slug === active.slug;
              return (
                <button
                  key={product.id}
                  onClick={() => setSelectedSlug(product.slug)}
                  className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 font-heading text-sm font-bold transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? "border-transparent shadow-xl scale-[1.04]"
                      : "border-white/20 bg-black/30 text-white/75 hover:border-white/50 hover:text-white"
                  }`}
                  style={
                    isSelected
                      ? {
                          backgroundColor: product.theme.primary,
                          color: product.theme.textOnPrimary,
                          boxShadow: `0 0 28px ${product.theme.glow}`,
                        }
                      : undefined
                  }
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: isSelected
                        ? product.theme.textOnPrimary
                        : product.theme.primary,
                    }}
                  />
                  {product.shortName}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="grid items-center gap-10 lg:grid-cols-12"
            >
              {/* 3D Can spotlight */}
              <div className="relative lg:col-span-5">
                <div className="h-[360px] w-full sm:h-[450px] flex items-center justify-center">
                  <CanCanvas
                    product={active}
                    className="h-full w-full"
                    canScale={0.88}
                    showOrbits
                    showSparkles
                    spinSpeed={0.4}
                    fallbackSize="lg"
                  />
                </div>
              </div>

              {/* Product details & buy box */}
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-4 py-1.5 text-[11px] font-heading font-bold uppercase tracking-[0.2em] text-white/90">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: active.theme.primary }}
                  />
                  {active.theme.badgeText}
                </div>

                <h3 className="mt-5 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.0] tracking-tight text-white">
                  {active.name}
                </h3>

                <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75">
                  {active.description}
                </p>

                {/* Flavor notes pills */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {active.flavorNotes.map((note) => (
                    <span
                      key={note}
                      className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/90"
                    >
                      {note}
                    </span>
                  ))}
                </div>

                {/* Key Ingredients */}
                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  {active.ingredients.slice(0, 4).map((ing) => (
                    <div
                      key={ing.name}
                      className="rounded-2xl border border-white/10 bg-black/35 p-3.5 backdrop-blur-sm"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: ing.accent }}
                        />
                        <h4 className="font-heading text-sm font-bold text-white">
                          {ing.name}
                        </h4>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-white/60">
                        {ing.benefit}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Pack selector */}
                <div className="mt-7">
                  <p className="mb-2.5 text-xs font-heading font-semibold uppercase tracking-[0.2em] text-white/55">
                    Select Pack Size
                  </p>
                  <div className="grid grid-cols-3 gap-2.5 max-w-lg">
                    {active.packs.map((pack) => {
                      const picked = pack.id === activePack.id;
                      return (
                        <button
                          key={pack.id}
                          onClick={() => setSelectedPackId(pack.id)}
                          className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                            picked
                              ? "border-white bg-white/15"
                              : "border-white/15 bg-black/30 hover:border-white/40"
                          }`}
                        >
                          <span className="text-xs font-heading font-bold text-white">
                            {pack.label}
                          </span>
                          <span
                            className="mt-1 font-heading text-base font-extrabold"
                            style={{ color: active.theme.primary }}
                          >
                            {formatInr(pack.priceInr)}
                          </span>
                          {pack.savingsLabel && (
                            <span className="mt-0.5 text-[10px] font-medium text-white/65">
                              {pack.savingsLabel}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Animated Purchase CTA */}
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleStageBuy}
                    className="inline-flex items-center gap-2.5 rounded-full px-8 py-4 font-heading text-sm sm:text-base font-extrabold transition shadow-2xl cursor-pointer"
                    style={{
                      backgroundColor: active.theme.primary,
                      color: active.theme.textOnPrimary,
                      boxShadow: `0 0 40px ${active.theme.glow}`,
                    }}
                  >
                    {justAdded ? (
                      <>
                        <Check className="h-5 w-5" />
                        Added to Stash
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-5 w-5" />
                        Add {activePack.label} · {formatInr(activePack.priceInr)}
                      </>
                    )}
                  </motion.button>

                  <Link
                    href={`/drinks/${active.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-6 py-4 font-heading text-sm font-semibold text-white transition hover:border-white hover:bg-white hover:text-[#07070B]"
                  >
                    Full Nutrition & Details
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
