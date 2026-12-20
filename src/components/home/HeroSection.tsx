"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Sparkles, Zap } from "lucide-react";
import { CanFallback2D } from "@/components/3d/CanFallback2D";
import { formatInr } from "@/lib/pricing";
import type { Product } from "@/types";

const CanCanvas = dynamic(
  () => import("@/components/3d/CanCanvas").then((mod) => mod.CanCanvas),
  { ssr: false, loading: () => null }
);

interface HeroSectionProps {
  products: Product[];
}

export function HeroSection({ products }: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeProduct = products[activeIndex] ?? products[0];

  if (!activeProduct) return null;

  return (
    <section
      className="relative min-h-[100svh] w-full overflow-hidden pt-24 pb-16 flex flex-col justify-between transition-colors duration-700"
      style={{
        background: `radial-gradient(circle at 50% 44%, ${activeProduct.theme.secondary}55 0%, ${activeProduct.theme.surface} 46%, #050508 100%)`,
      }}
    >
      {/* Animated gradient mesh orbs */}
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-[540px] w-[540px] -translate-x-1/2 rounded-full blur-[130px] opacity-55 transition-colors duration-700 animate-pulse"
        style={{ backgroundColor: activeProduct.theme.primary }}
      />
      <div
        className="pointer-events-none absolute -bottom-40 -left-24 h-[420px] w-[420px] rounded-full blur-[120px] opacity-40 transition-colors duration-700"
        style={{ backgroundColor: activeProduct.theme.secondary }}
      />
      <div
        className="pointer-events-none absolute top-1/3 -right-24 h-[360px] w-[360px] rounded-full blur-[120px] opacity-35 transition-colors duration-700"
        style={{ backgroundColor: activeProduct.theme.primary }}
      />

      {/* Decorative floating botanical chips */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute left-[8%] top-[28%] h-14 w-14 rounded-2xl border border-white/25 backdrop-blur-md animate-float-slow rotate-12 shadow-2xl"
        style={{
          background: `linear-gradient(135deg, ${activeProduct.theme.primary}88, transparent)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute right-[10%] top-[22%] h-10 w-10 rounded-full border border-white/30 backdrop-blur-md animate-float-delayed"
        style={{
          background: `radial-gradient(circle at 30% 30%, #fff, ${activeProduct.theme.primary})`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute left-[14%] bottom-[22%] h-8 w-20 rounded-full border border-white/20 bg-white/10 backdrop-blur-md animate-float-delayed -rotate-12"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute right-[12%] bottom-[26%] h-16 w-16 rounded-full border-4 animate-float-slow opacity-70"
        style={{ borderColor: activeProduct.theme.primary }}
      />

      {/* Giant background typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none overflow-hidden text-center"
      >
        <motion.h1
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-[23vw] sm:text-[21vw] lg:text-[18.5vw] font-extrabold leading-[0.85] tracking-[0.04em] text-white/[0.11] whitespace-nowrap"
        >
          VYORA
        </motion.h1>
      </div>

      {/* Main content container */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left copy block */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.75, delay: 0.1 }}
          className="order-2 flex flex-col items-center text-center lg:order-1 lg:col-span-4 lg:items-start lg:text-left"
        >
          <span
            className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-heading font-bold uppercase tracking-[0.22em] backdrop-blur-md transition-colors duration-500"
            style={{
              borderColor: `${activeProduct.theme.primary}66`,
              color: activeProduct.theme.primary,
              backgroundColor: "rgba(0,0,0,0.35)",
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Spark Your Frequency
          </span>

          <h2 className="mt-5 font-display text-4xl sm:text-5xl xl:text-[3.6rem] font-extrabold leading-[0.98] tracking-tight text-white">
            ENERGY,{" "}
            <span
              className="transition-colors duration-500"
              style={{ color: activeProduct.theme.primary }}
            >
              REINVENTED.
            </span>
          </h2>

          <p className="mt-5 max-w-sm text-sm sm:text-base leading-relaxed text-white/75">
            {activeProduct.tagline} Crafted with botanical caffeine, L-theanine, real fruit extracts, and{" "}
            <strong className="text-white">zero added sugar</strong>.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <a
              href="#showcase"
              className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-heading text-sm font-bold transition-all duration-300 hover:scale-[1.03] shadow-xl"
              style={{
                backgroundColor: activeProduct.theme.primary,
                color: activeProduct.theme.textOnPrimary,
                boxShadow: `0 0 38px ${activeProduct.theme.glow}`,
              }}
            >
              Explore Drinks
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href={`/drinks/${activeProduct.slug}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3.5 font-heading text-sm font-semibold text-white backdrop-blur-md transition hover:border-white hover:bg-white hover:text-[#07070B]"
            >
              Shop {activeProduct.shortName} · {formatInr(activeProduct.priceInr)}
            </Link>
          </div>
        </motion.div>

        {/* Center 3D Beverage Can */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="relative order-1 flex items-center justify-center lg:order-2 lg:col-span-5"
        >
          {/* Fallback visible seamlessly underneath until canvas mounts */}
          <div className="relative h-[360px] w-full sm:h-[460px] lg:h-[540px] flex items-center justify-center">
            <CanCanvas
              product={activeProduct}
              className="h-full w-full"
              canScale={0.9}
              showOrbits
              showSparkles
              spinSpeed={0.36}
              fallbackSize="lg"
            />
          </div>
          <div className="pointer-events-none sr-only">
            <CanFallback2D product={activeProduct} size="lg" />
          </div>
          <span className="pointer-events-none absolute bottom-1 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-white/60 backdrop-blur-md">
            Drag to rotate 3D can
          </span>
        </motion.div>

        {/* Right flavor switcher & live specs */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.75, delay: 0.18 }}
          className="order-3 flex flex-col items-center gap-5 lg:col-span-3 lg:items-end"
        >
          {/* Quick stats card */}
          <div className="glass-panel w-full max-w-xs rounded-3xl p-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-white/55">
              <span>{activeProduct.shortName}</span>
              <span className="inline-flex items-center gap-1" style={{ color: activeProduct.theme.primary }}>
                <Zap className="h-3 w-3" /> {activeProduct.caffeineMg}mg
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-black/35 py-2.5">
                <p className="font-heading text-lg font-extrabold text-white">
                  {activeProduct.calories}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-white/50">kcal</p>
              </div>
              <div className="rounded-2xl bg-black/35 py-2.5">
                <p className="font-heading text-lg font-extrabold text-white">
                  {activeProduct.sugarGrams}g
                </p>
                <p className="text-[10px] uppercase tracking-wider text-white/50">sugar</p>
              </div>
              <div className="rounded-2xl bg-black/35 py-2.5">
                <p className="font-heading text-lg font-extrabold text-white">
                  {activeProduct.volumeMl}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-white/50">ml</p>
              </div>
            </div>
          </div>

          {/* Interactive flavor dots */}
          <div className="w-full max-w-xs">
            <p className="mb-2.5 text-center text-[11px] font-heading font-semibold uppercase tracking-[0.2em] text-white/55 lg:text-right">
              Switch Flavour
            </p>
            <div className="grid grid-cols-2 gap-2">
              {products.map((p, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={p.id}
                    onClick={() => setActiveIndex(idx)}
                    className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-heading font-semibold transition-all duration-300 cursor-pointer ${
                      selected
                        ? "border-white/70 bg-white/15 text-white scale-[1.03]"
                        : "border-white/10 bg-black/30 text-white/65 hover:border-white/30 hover:text-white"
                    }`}
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-full shadow-inner"
                      style={{
                        backgroundColor: p.theme.primary,
                        boxShadow: selected ? `0 0 12px ${p.theme.primary}` : "none",
                      }}
                    />
                    <span className="truncate">{p.shortName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <div className="relative z-10 mt-6 flex flex-col items-center gap-2">
        <a
          href="#showcase"
          className="inline-flex flex-col items-center gap-1.5 text-[10px] font-heading font-semibold uppercase tracking-[0.26em] text-white/55 transition hover:text-[#C8FF2E]"
        >
          <span>Scroll to discover</span>
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          >
            <ArrowDown className="h-4 w-4" />
          </motion.span>
        </a>
      </div>
    </section>
  );
}
