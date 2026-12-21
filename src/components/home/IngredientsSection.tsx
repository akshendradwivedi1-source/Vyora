"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Droplets, Flame, Leaf, Sparkles, Sun, Zap } from "lucide-react";
import { BlossomLayer } from "./BlossomLayer";
import { WaveDivider } from "./FunkyGraphics";

const INGREDIENTS = [
  {
    name: "Japanese Yuzu",
    role: "Bright Aroma & Vitamin C",
    detail: "A crisp, floral citrus note sharper than lemon and softer than grapefruit—gives Citrus Blast its unmistakable lift.",
    bg: "#FFE436",
    icon: Sun,
  },
  {
    name: "Green Tea + Yerba",
    role: "140–160mg Natural Caffeine",
    detail: "Plant-sourced alkaloids deliver steady mental energy without synthetic bitterness or jittery spikes.",
    bg: "#C8FF2E",
    icon: Leaf,
  },
  {
    name: "L-Theanine",
    role: "Calm Focus Ratio",
    detail: "An amino acid naturally found in tea leaves that smooths caffeine into locked-in, creative flow.",
    bg: "#1FE4D4",
    icon: Sparkles,
  },
  {
    name: "Wild Berries & Hibiscus",
    role: "Antioxidant Complexity",
    detail: "Cold-pressed blackberry and tart hibiscus calyx add vivid natural color and crisp botanical finish.",
    bg: "#FF2E88",
    lightText: true,
    icon: Droplets,
  },
  {
    name: "Alphonso & Ginger",
    role: "Warm Tropical Momentum",
    detail: "Peak-season mango aroma balanced with a refreshing micro-tingle of cold-pressed young ginger root.",
    bg: "#FF6B1A",
    lightText: true,
    icon: Flame,
  },
  {
    name: "Electrolytes & B-Vitamins",
    role: "Cellular Hydration",
    detail: "Trace Himalayan minerals, potassium, magnesium, and 100% RDA B6/B12 support stamina all day.",
    bg: "#FFF9EE",
    icon: Zap,
  },
];

export function IngredientsSection() {
  return (
    <section className="relative overflow-hidden bg-[#FAF1DE] text-[#0F3526]">
      <BlossomLayer variant="ingredients" />
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-block rounded-full border-2 border-[#0F3526] bg-[#1FE4D4] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] text-[#0F3526] funky-shadow-sm rotate-1">
            Transparent Formulation
          </span>
          <h2 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0F3526]">
            Every drop earns its spot.
          </h2>
          <p className="mt-4 text-base font-medium text-[#0F3526]/75">
            No mystery proprietary blends. Just real botanical ingredients picked for big flavour and clean energy.
          </p>
        </div>

        {/* Full-bleed flat-lay visual */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="relative mt-12 overflow-hidden rounded-[36px] border-[3px] border-[#0F3526] aspect-[16/8] funky-shadow-lg"
        >
          <Image
            src="/images/ingredients-flatlay.jpg"
            alt="Botanical ingredients including yuzu citrus, berries, mango, green tea leaves, ginger, and crystal ice"
            fill
            className="object-cover"
            sizes="(max-width: 1280px) 100vw, 1280px"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F3526]/70 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-4">
            <span className="rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-4 py-1.5 text-xs font-heading font-extrabold uppercase tracking-[0.16em] text-[#0F3526] funky-shadow-sm">
              Zero Artificial Colors · Vegan · Gluten-Free
            </span>
          </div>
        </motion.div>

        {/* Funky Ingredient Cards */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {INGREDIENTS.map((item, idx) => {
            const Icon = item.icon;
            const ink = item.lightText ? "text-[#FFF9EE]" : "text-[#0F3526]";
            const subInk = item.lightText ? "text-[#FFF9EE]/85" : "text-[#0F3526]/75";
            return (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.48, delay: idx * 0.05 }}
                whileHover={{ y: -6, rotate: idx % 2 === 0 ? -1 : 1 }}
                className="rounded-[28px] border-[3px] border-[#0F3526] p-6 funky-shadow transition-shadow"
                style={{ backgroundColor: item.bg }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE] text-[#0F3526]">
                  <Icon className="h-5 w-5" />
                </div>
                <p className={`mt-5 text-[11px] font-heading font-extrabold uppercase tracking-[0.18em] ${subInk}`}>
                  {item.role}
                </p>
                <h3 className={`mt-1.5 font-display text-2xl font-extrabold ${ink}`}>
                  {item.name}
                </h3>
                <p className={`mt-2.5 text-sm font-medium leading-relaxed ${subInk}`}>
                  {item.detail}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
      <WaveDivider fill="#FFF9EE" bg="#FAF1DE" />
    </section>
  );
}
