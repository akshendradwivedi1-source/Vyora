"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, ShoppingBag, Sparkles, Star } from "lucide-react";
import { CanFallback2D } from "@/components/3d/CanFallback2D";
import { BlossomLayer } from "./BlossomLayer";
import { DancingTeddy } from "./DancingTeddy";
import { FlavorFruitIllustration, WaveDivider } from "./FunkyGraphics";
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

function getCardPalette(slug: string) {
  const s = slug.toLowerCase();
  if (s.includes("berry"))
    return { bg: "#FF2E88", soft: "#FFE0EE", accent: "#FFE436", text: "#FFF9EE", badgeBg: "#FFE436", badgeText: "#0F3526" };
  if (s.includes("tropical"))
    return { bg: "#FF6B1A", soft: "#FFE8D6", accent: "#C8FF2E", text: "#FFF9EE", badgeBg: "#C8FF2E", badgeText: "#0F3526" };
  if (s.includes("original"))
    return { bg: "#1FE4D4", soft: "#D8FAF7", accent: "#0F3526", text: "#0F3526", badgeBg: "#0F3526", badgeText: "#FFE436" };
  return { bg: "#C8FF2E", soft: "#F2FFCC", accent: "#0F3526", text: "#0F3526", badgeBg: "#0F3526", badgeText: "#FFE436" };
}

export function ProductShowcase({ products }: ProductShowcaseProps) {
  const [selectedSlug, setSelectedSlug] = useState(products[0]?.slug ?? "");
  const [selectedPackId, setSelectedPackId] = useState<"single" | "pack-4" | "pack-12">("pack-4");
  const [justAdded, setJustAdded] = useState(false);
  const [sparkleBurst, setSparkleBurst] = useState(0);
  const lineupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(".vyora-product-card", {
        y: 34,
        opacity: 0,
        duration: 0.72,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: lineupRef.current,
          start: "top 82%",
          once: true,
        },
      });
    }, lineupRef);
    return () => ctx.revert();
  }, []);

  const { addItem } = useCart();
  const { pushToast } = useToast();

  const active = products.find((p) => p.slug === selectedSlug) ?? products[0];
  if (!active) return null;

  const activePalette = getCardPalette(active.slug);
  const activePack = active.packs.find((pk) => pk.id === selectedPackId) ?? active.packs[0];

  const handleStageBuy = () => {
    const added = addItem(active, activePack, 1);
    if (!added) return;
    pushToast(`${active.name} (${activePack.label}) added to your cart.`);
    setJustAdded(true);
    setSparkleBurst((b) => b + 1);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <section id="showcase" className="relative scroll-mt-20 overflow-hidden bg-[#FFF9EE] text-[#0F3526]">
      {/* Funky kinetic marquee ribbon */}
      <div className="overflow-hidden border-y-2 border-[#0F3526] bg-[#0F3526] py-3.5 text-[#FFE436]">
        <div className="animate-marquee flex items-center gap-10 font-display text-sm sm:text-base font-extrabold uppercase tracking-[0.18em]">
          {[...Array(2)].map((_, copyIdx) => (
            <div key={copyIdx} className="flex items-center gap-10">
              <span>Good Energy</span>
              <span className="text-[#C8FF2E]">✦</span>
              <span>Great Vibes</span>
              <span className="text-[#FF6B1A]">✦</span>
              <span>Zero Added Sugar</span>
              <span className="text-[#1FE4D4]">✦</span>
              <span>Real Fruit Sparkle</span>
              <span className="text-[#C8FF2E]">✦</span>
              <span>Crafted in India</span>
              <span className="text-[#FF6B1A]">✦</span>
              <span>100% Recyclable</span>
              <span className="text-[#1FE4D4]">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* 4-Product Playful Lineup on Cream */}
      <div className="relative funky-dots">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] text-[#0F3526] funky-shadow-sm -rotate-1">
                <Sparkles className="h-3.5 w-3.5" /> The Flavour Crew
              </span>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[0.95] tracking-tight text-[#0F3526]">
                Four loud moods.{" "}
                <span className="inline-block rounded-2xl border-2 border-[#0F3526] bg-[#C8FF2E] px-3 py-0.5 funky-shadow-sm rotate-1">
                  Zero crash.
                </span>
              </h2>
            </div>
            <Link
              href="/drinks"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-6 py-3 font-heading text-sm font-extrabold text-[#0F3526] funky-shadow-sm transition hover:-translate-y-0.5 hover:bg-[#1FE4D4]"
            >
              See All Drinks
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div ref={lineupRef} className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, idx) => {
              const isSelected = product.slug === active.slug;
              const pal = getCardPalette(product.slug);
              return (
                <motion.div
                  key={product.id}
                  whileHover={{ y: -8, rotate: idx % 2 === 0 ? -1.5 : 1.5 }}
                  transition={{ type: "spring", stiffness: 320, damping: 22 }}
                  onClick={() => setSelectedSlug(product.slug)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedSlug(product.slug);
                    }
                  }}
                  className={`vyora-product-card group relative flex flex-col overflow-hidden rounded-[32px] border-[3px] border-[#0F3526] p-5 transition-all cursor-pointer ${
                    isSelected ? "funky-shadow-lg -translate-y-1" : "funky-shadow"
                  }`}
                  style={{ backgroundColor: pal.soft }}
                >
                  {/* Floating illustrated fruit sticker */}
                  <div className="pointer-events-none absolute -right-3 -top-3 z-20 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                    <FlavorFruitIllustration slug={product.slug} className="w-16 h-16 drop-shadow-[2px_3px_0px_#0F3526]" />
                  </div>

                  <div className="relative z-10 flex items-center justify-between pr-12">
                    <span
                      className="rounded-full border-2 border-[#0F3526] px-3 py-0.5 text-[10px] font-heading font-extrabold uppercase tracking-[0.14em]"
                      style={{ backgroundColor: pal.badgeBg, color: pal.badgeText }}
                    >
                      {product.category}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white border border-[#0F3526] px-2 py-0.5 text-[11px] font-bold text-[#0F3526]">
                      <Star className="h-3 w-3 fill-[#FF6B1A] text-[#FF6B1A]" />
                      {product.rating.toFixed(1)}
                    </span>
                  </div>

                  {/* Vibrant color arch behind can */}
                  <div
                    className="relative z-10 mt-4 mb-4 flex h-48 w-full items-center justify-center rounded-[26px] border-2 border-[#0F3526] overflow-hidden"
                    style={{ backgroundColor: pal.bg }}
                  >
                    <div className="transition-transform duration-500 group-hover:scale-110 group-hover:-translate-y-1 group-hover:rotate-3">
                      <CanFallback2D product={product} size="sm" />
                    </div>
                  </div>

                  <div className="relative z-10 mt-auto">
                    <h3 className="font-display text-2xl font-extrabold leading-tight text-[#0F3526]">
                      {product.shortName}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs font-medium leading-relaxed text-[#0F3526]/75">
                      {product.tagline}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t-2 border-[#0F3526]/15 pt-4">
                      <div>
                        <span className="font-display text-xl font-extrabold text-[#0F3526]">
                          {formatInr(product.priceInr)}
                        </span>
                        <span className="ml-1 text-[11px] font-bold text-[#0F3526]/55">
                          / can
                        </span>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const added = addItem(product, product.packs[0], 1);
                          if (added) {
                            pushToast(`${product.name} added to cart.`);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-4 py-2 text-xs font-heading font-extrabold text-[#FFE436] transition hover:bg-[#FF6B1A] hover:text-[#FFF9EE] cursor-pointer"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        Add
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Wave into Interactive Color-Shifting 3D Spotlight */}
      <WaveDivider fill={activePalette.bg} bg="#FFF9EE" />

      <div
        className="relative overflow-hidden py-16 lg:py-24 transition-colors duration-700"
        style={{ backgroundColor: activePalette.bg }}
      >
        <BlossomLayer variant="showcase" />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            activePalette.text === "#0F3526" ? "funky-dots" : "funky-dots-light"
          }`}
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Flavour pill bar */}
          <div className="mb-12 flex flex-wrap items-center justify-center gap-3">
            {products.map((product) => {
              const isSelected = product.slug === active.slug;
              return (
                <motion.button
                  key={product.id}
                  whileHover={{ scale: 1.06, y: -2 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setSelectedSlug(product.slug)}
                  className={`inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] px-5 py-2.5 font-heading text-sm font-extrabold transition cursor-pointer ${
                    isSelected
                      ? "bg-[#0F3526] text-[#FFE436] funky-shadow-sm"
                      : "bg-[#FFF9EE] text-[#0F3526] hover:bg-[#FFE436]"
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-[#0F3526]"
                    style={{ backgroundColor: product.theme.primary }}
                  />
                  {product.shortName}
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.38 }}
              className="grid items-center gap-10 lg:grid-cols-12"
            >
              {/* 3D Can spotlight */}
              <div className="relative lg:col-span-5">
                <div className="absolute -left-2 top-6 z-20 hidden sm:block animate-wiggle">
                  <FlavorFruitIllustration slug={active.slug} className="w-20 h-20 drop-shadow-[3px_4px_0px_#0F3526]" />
                </div>
                <div className="h-[360px] w-full sm:h-[460px] flex items-center justify-center">
                  <CanCanvas
                    product={active}
                    className="h-full w-full"
                    canScale={0.9}
                    showOrbits
                    showSparkles
                    spinSpeed={0.42}
                    fallbackSize="lg"
                  />
                </div>
              </div>

              {/* Bold Cream Buy Box */}
              <div className="lg:col-span-7">
                <div className="rounded-[36px] border-[3px] border-[#0F3526] bg-[#FFF9EE] p-7 sm:p-10 text-[#0F3526] funky-shadow-lg">
                  <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.18em] text-[#0F3526] -rotate-1">
                    {active.theme.badgeText}
                  </div>

                  <h3 className="mt-4 font-display text-4xl sm:text-5xl font-extrabold leading-[0.98] tracking-tight text-[#0F3526]">
                    {active.name}
                  </h3>

                  <p className="mt-4 text-sm sm:text-base font-medium leading-relaxed text-[#0F3526]/80">
                    {active.description}
                  </p>

                  {/* Flavor notes */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {active.flavorNotes.map((note) => (
                      <span
                        key={note}
                        className="rounded-full border-2 border-[#0F3526] bg-[#FAF1DE] px-3.5 py-1 text-xs font-heading font-bold text-[#0F3526]"
                      >
                        {note}
                      </span>
                    ))}
                  </div>

                  {/* Key ingredients */}
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {active.ingredients.slice(0, 4).map((ing) => (
                      <div
                        key={ing.name}
                        className="rounded-2xl border-2 border-[#0F3526]/20 bg-white p-3.5"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-[#0F3526]"
                            style={{ backgroundColor: ing.accent }}
                          />
                          <h4 className="font-heading text-sm font-extrabold text-[#0F3526]">
                            {ing.name}
                          </h4>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#0F3526]/65">
                          {ing.benefit}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Pack selector */}
                  <div className="mt-6">
                    <p className="mb-2.5 text-xs font-heading font-extrabold uppercase tracking-[0.2em] text-[#0F3526]/65">
                      Pick Your Pack
                    </p>
                    <div className="grid grid-cols-3 gap-2.5">
                      {active.packs.map((pack) => {
                        const picked = pack.id === activePack.id;
                        return (
                          <button
                            key={pack.id}
                            onClick={() => setSelectedPackId(pack.id)}
                            className={`flex flex-col items-start rounded-2xl border-2 border-[#0F3526] p-3.5 text-left transition cursor-pointer ${
                              picked
                                ? "bg-[#0F3526] text-[#FFF9EE] funky-shadow-sm"
                                : "bg-white text-[#0F3526] hover:bg-[#FFE436]"
                            }`}
                          >
                            <span className="text-xs font-heading font-extrabold">
                              {pack.label}
                            </span>
                            <span
                              className={`mt-1 font-display text-base font-extrabold ${
                                picked ? "text-[#C8FF2E]" : "text-[#0F3526]"
                              }`}
                            >
                              {formatInr(pack.priceInr)}
                            </span>
                            {pack.savingsLabel && (
                              <span
                                className={`mt-0.5 text-[10px] font-bold ${
                                  picked ? "text-[#FFE436]" : "text-[#FF6B1A]"
                                }`}
                              >
                                {pack.savingsLabel}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Purchase CTA with sparkle burst */}
                  <div className="relative mt-7 flex flex-wrap items-center gap-3">
                    <div className="relative">
                      <AnimatePresence>
                        {sparkleBurst > 0 && justAdded && (
                          <motion.span
                            key={sparkleBurst}
                            initial={{ opacity: 1, scale: 0.6, y: 0 }}
                            animate={{ opacity: 0, scale: 1.8, y: -34 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.7 }}
                            className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 text-lg"
                          >
                            🌸✨💖
                          </motion.span>
                        )}
                      </AnimatePresence>
                      <motion.button
                        whileHover={{ scale: 1.04, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleStageBuy}
                        className="inline-flex items-center gap-2.5 rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] px-8 py-4 font-heading text-sm sm:text-base font-extrabold text-[#0F3526] funky-shadow-sm hover:bg-[#FFE436] transition cursor-pointer"
                      >
                        {justAdded ? (
                          <>
                            <Check className="h-5 w-5" />
                            Added to Stash!
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="h-5 w-5" />
                            Add {activePack.label} · {formatInr(activePack.priceInr)}
                          </>
                        )}
                      </motion.button>
                    </div>

                    <Link
                      href={`/drinks/${active.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-white px-6 py-4 font-heading text-sm font-extrabold text-[#0F3526] transition hover:bg-[#0F3526] hover:text-[#FFF9EE]"
                    >
                      Full Details
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>

                    <div className="hidden xl:block ml-auto">
                      <DancingTeddy mood="groove" greeting="Great pick! 🧸" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <WaveDivider fill="#0F3526" bg={activePalette.bg} />
    </section>
  );
}
