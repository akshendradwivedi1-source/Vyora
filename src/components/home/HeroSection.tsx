"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, Sparkles, Zap } from "lucide-react";
import { CanFallback2D } from "@/components/3d/CanFallback2D";
import { BlossomLayer } from "./BlossomLayer";
import { DancingTeddy } from "./DancingTeddy";
import {
  BerryClusterSvg,
  BotanicalLeafSvg,
  CitrusSliceSvg,
  LimeSliceSvg,
  MangoIconSvg,
  SunburstSticker,
  WaveDivider,
} from "./FunkyGraphics";
import { formatInr } from "@/lib/pricing";
import type { Product } from "@/types";

const CanCanvas = dynamic(
  () => import("@/components/3d/CanCanvas").then((mod) => mod.CanCanvas),
  { ssr: false, loading: () => null }
);

interface HeroSectionProps {
  products: Product[];
}

function getHeroBg(slug: string): string {
  const s = slug.toLowerCase();
  if (s.includes("berry")) return "linear-gradient(145deg, #FF2E88 0%, #FF6B1A 52%, #FFE436 100%)";
  if (s.includes("tropical")) return "linear-gradient(145deg, #FF6B1A 0%, #FFE436 58%, #C8FF2E 100%)";
  if (s.includes("original")) return "linear-gradient(145deg, #1FE4D4 0%, #0E8A7D 52%, #0F3526 100%)";
  return "linear-gradient(145deg, #C8FF2E 0%, #FFE436 55%, #1FE4D4 100%)";
}

function getHeroIsLight(slug: string): boolean {
  const s = slug.toLowerCase();
  return !s.includes("original");
}

export function HeroSection({ products }: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const backdropY = useTransform(scrollYProgress, [0, 1], ["0%", "26%"]);
  const canParallaxY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const activeProduct = products[activeIndex] ?? products[0];

  if (!activeProduct) return null;

  const isLightHero = getHeroIsLight(activeProduct.slug);
  const ink = isLightHero ? "#0F3526" : "#FFF9EE";

  return (
    <section
      ref={heroRef}
      className="relative min-h-[100svh] w-full overflow-hidden pt-24 flex flex-col justify-between transition-all duration-700"
      style={{
        background: getHeroBg(activeProduct.slug),
      }}
    >
      {/* Subtle dotted funky pattern + falling cherry blossom petals */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isLightHero ? "funky-dots" : "funky-dots-light"
        }`}
      />
      <BlossomLayer variant="hero" />

      {/* Playful decorative color blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#FFE436]/55 border-4 border-[#0F3526]/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-20 h-64 w-64 rounded-full bg-[#FF6B1A]/35 border-4 border-[#0F3526]/10"
      />

      {/* Floating original SVG fruit illustrations */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute left-[4%] top-[24%] z-20 animate-float-slow"
      >
        <CitrusSliceSvg className="w-20 h-20 lg:w-24 lg:h-24 drop-shadow-[4px_5px_0px_#0F3526]" />
      </motion.div>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute right-[6%] top-[20%] z-20 animate-wiggle"
      >
        <LimeSliceSvg className="w-16 h-16 lg:w-22 lg:h-22 drop-shadow-[4px_5px_0px_#0F3526]" />
      </motion.div>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute left-[9%] bottom-[20%] z-20 animate-float-delayed"
      >
        <BerryClusterSvg className="w-20 h-20 drop-shadow-[4px_5px_0px_#0F3526]" />
      </motion.div>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute right-[8%] bottom-[22%] z-20 animate-float-slow"
      >
        {activeProduct.slug.includes("tropical") ? (
          <MangoIconSvg className="w-22 h-22 drop-shadow-[4px_5px_0px_#0F3526]" />
        ) : (
          <BotanicalLeafSvg className="w-20 h-20 drop-shadow-[4px_5px_0px_#0F3526]" />
        )}
      </motion.div>

      {/* Giant funky background VYORA typography */}
      <motion.div
        aria-hidden="true"
        style={{ y: backdropY }}
        className="pointer-events-none absolute inset-x-0 top-[46%] -translate-y-1/2 select-none overflow-hidden text-center will-change-transform"
      >
        <motion.h1
          initial={{ opacity: 0, scale: 0.9, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-[24vw] sm:text-[21vw] lg:text-[19vw] font-extrabold leading-[0.82] tracking-[0.02em] whitespace-nowrap"
          style={{
            color: isLightHero ? "rgba(15, 53, 38, 0.12)" : "rgba(255, 249, 238, 0.16)",
          }}
        >
          VYORA
        </motion.h1>
      </motion.div>

      {/* Main content */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-8 py-4">
        {/* Left playful headline block */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.08 }}
          className="order-2 flex flex-col items-center text-center lg:order-1 lg:col-span-4 lg:items-start lg:text-left"
        >
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-1.5 text-[11px] font-heading font-extrabold uppercase tracking-[0.16em] text-[#0F3526] funky-shadow-sm -rotate-2">
            <Sparkles className="h-3.5 w-3.5 text-[#FF6B1A]" />
            Good Energy · Great Vibes
          </span>

          <h2
            className="mt-5 font-display text-4xl sm:text-5xl xl:text-[3.7rem] font-extrabold leading-[0.95] tracking-tight"
            style={{ color: ink }}
          >
            GOOD{" "}
            <span className="inline-block rounded-2xl border-2 border-[#0F3526] bg-[#FFE436] px-2.5 py-0.5 text-[#0F3526] funky-shadow-sm rotate-1">
              ENERGY.
            </span>
            <br />
            <span className="mt-2 inline-block">GREAT VIBES.</span>
          </h2>

          <p
            className="mt-5 max-w-sm text-sm sm:text-base font-medium leading-relaxed"
            style={{ color: isLightHero ? "rgba(15,53,38,0.88)" : "rgba(255,249,238,0.9)" }}
          >
            {activeProduct.tagline} Real fruit sparkle, plant caffeine, L-theanine focus, and{" "}
            <strong className="underline decoration-2 underline-offset-4 decoration-[#FF6B1A]">
              zero added sugar
            </strong>
            .
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <motion.a
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              href="#showcase"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-7 py-3.5 font-heading text-sm font-extrabold text-[#C8FF2E] funky-shadow-sm hover:bg-[#FF6B1A] hover:text-[#FFF9EE] transition-colors"
            >
              Explore Drinks
              <ArrowRight className="h-4 w-4" />
            </motion.a>
            <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.95 }}>
              <Link
                href={`/drinks/${activeProduct.slug}`}
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-6 py-3.5 font-heading text-sm font-extrabold text-[#0F3526] funky-shadow-sm hover:bg-[#FFE436] transition-colors"
              >
                Shop {activeProduct.shortName} · {formatInr(activeProduct.priceInr)}
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Center 3D Beverage Can */}
        <motion.div
          style={{ y: canParallaxY }}
          initial={{ opacity: 0, y: 34, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative order-1 flex items-center justify-center lg:order-2 lg:col-span-5 will-change-transform"
        >
          {/* Rotating funky sticker badge */}
          <div className="hidden sm:block absolute -top-2 right-2 lg:right-4 z-30">
            <SunburstSticker
              label="0G SUGAR"
              sublabel="ALL SPARK"
              bg="#FFE436"
              text="#0F3526"
            />
          </div>

          {/* Waving VYORA Dancing Teddy Mascot */}
          <div className="hidden md:block absolute -bottom-2 -left-2 lg:-left-6 z-30">
            <DancingTeddy mood="wave" greeting="Hey! Sip VYORA ✨" />
          </div>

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
          <span className="pointer-events-none absolute bottom-1 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-3.5 py-1 text-[10px] font-heading font-extrabold uppercase tracking-[0.18em] text-[#0F3526] funky-shadow-sm">
            Drag to spin 3D can ↻
          </span>
        </motion.div>

        {/* Right flavour switcher & playful spec sticker */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.16 }}
          className="order-3 flex flex-col items-center gap-5 lg:col-span-3 lg:items-end"
        >
          <div className="w-full max-w-xs rounded-[28px] border-2 border-[#0F3526] bg-[#FFF9EE] p-5 funky-shadow rotate-1">
            <div className="flex items-center justify-between text-xs font-heading font-extrabold uppercase tracking-[0.14em] text-[#0F3526]">
              <span>{activeProduct.shortName}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C8FF2E] border border-[#0F3526] px-2.5 py-0.5 text-[10px]">
                <Zap className="h-3 w-3" /> {activeProduct.caffeineMg}mg
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl border-2 border-[#0F3526] bg-[#FFE436] py-2.5">
                <p className="font-display text-lg font-extrabold text-[#0F3526]">
                  {activeProduct.calories}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F3526]/75">
                  kcal
                </p>
              </div>
              <div className="rounded-2xl border-2 border-[#0F3526] bg-[#1FE4D4] py-2.5">
                <p className="font-display text-lg font-extrabold text-[#0F3526]">
                  {activeProduct.sugarGrams}g
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F3526]/75">
                  sugar
                </p>
              </div>
              <div className="rounded-2xl border-2 border-[#0F3526] bg-[#C8FF2E] py-2.5">
                <p className="font-display text-lg font-extrabold text-[#0F3526]">
                  {activeProduct.volumeMl}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F3526]/75">
                  ml
                </p>
              </div>
            </div>
          </div>

          <div className="w-full max-w-xs">
            <p
              className="mb-2.5 text-center text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] lg:text-right"
              style={{ color: ink }}
            >
              Pick Your Vibe
            </p>
            <div className="grid grid-cols-2 gap-2">
              {products.map((p, idx) => {
                const selected = idx === activeIndex;
                return (
                  <motion.button
                    key={p.id}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setActiveIndex(idx)}
                    className={`flex items-center gap-2 rounded-full border-2 border-[#0F3526] px-3.5 py-2 text-xs font-heading font-extrabold transition-all cursor-pointer ${
                      selected
                        ? "bg-[#0F3526] text-[#FFE436] funky-shadow-sm"
                        : "bg-[#FFF9EE] text-[#0F3526] hover:bg-[#FFE436]"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-[#0F3526]"
                      style={{ backgroundColor: p.theme.primary }}
                    />
                    <span className="truncate">{p.shortName}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator + Wave transition into cream showcase */}
      <div className="relative z-10 flex flex-col items-center">
        <a
          href="#showcase"
          className="mb-2 inline-flex flex-col items-center gap-1 text-[10px] font-heading font-extrabold uppercase tracking-[0.24em] transition hover:scale-105"
          style={{ color: ink }}
        >
          <span>Scroll for vibes</span>
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
          >
            <ArrowDown className="h-4 w-4" />
          </motion.span>
        </a>
        <WaveDivider fill="#0F3526" />
      </div>
    </section>
  );
}
