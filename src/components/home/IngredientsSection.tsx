"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Droplets, Flame, Leaf, Sparkles, Sun, Zap } from "lucide-react";

const INGREDIENTS = [
  {
    name: "Japanese Yuzu",
    role: "Bright Aroma & Vitamin C",
    detail: "A crisp, floral citrus note sharper than lemon and softer than grapefruit—gives Citrus Blast its unmistakable lift.",
    accent: "#C8FF2E",
    icon: Sun,
  },
  {
    name: "Green Tea + Yerba",
    role: "140–160mg Natural Caffeine",
    detail: "Plant-sourced alkaloids deliver steady mental energy without synthetic bitterness or jittery spikes.",
    accent: "#00D67D",
    icon: Leaf,
  },
  {
    name: "L-Theanine",
    role: "Calm Focus Ratio",
    detail: "An amino acid naturally found in tea leaves that smooths caffeine into locked-in, creative flow.",
    accent: "#00E5FF",
    icon: Sparkles,
  },
  {
    name: "Wild Berries & Hibiscus",
    role: "Antioxidant Complexity",
    detail: "Cold-pressed blackberry and tart hibiscus calyx add vivid natural color and crisp botanical finish.",
    accent: "#FF2E88",
    icon: Droplets,
  },
  {
    name: "Alphonso & Ginger",
    role: "Warm Tropical Momentum",
    detail: "Peak-season mango aroma balanced with a refreshing micro-tingle of cold-pressed young ginger root.",
    accent: "#FF841F",
    icon: Flame,
  },
  {
    name: "Electrolytes & B-Vitamins",
    role: "Cellular Hydration",
    detail: "Trace Himalayan minerals, potassium, magnesium, and 100% RDA B6/B12 support stamina all day.",
    accent: "#8C3DFF",
    icon: Zap,
  },
];

export function IngredientsSection() {
  return (
    <section className="relative overflow-hidden bg-[#0A0B11] py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-heading font-bold uppercase tracking-[0.24em] text-[#00E5FF]">
            Transparent Formulation
          </span>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white">
            Every drop earns its place.
          </h2>
          <p className="mt-4 text-base text-white/65">
            No mystery proprietary blends. Just expressive botanical ingredients selected for both culinary flavour and clean performance.
          </p>
        </div>

        {/* Full-bleed flat-lay visual */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="relative mt-14 overflow-hidden rounded-[32px] border border-white/10 aspect-[16/8]"
        >
          <Image
            src="/images/ingredients-flatlay.jpg"
            alt="Botanical ingredients including yuzu citrus, berries, mango, green tea leaves, ginger, and crystal ice"
            fill
            className="object-cover"
            sizes="(max-width: 1280px) 100vw, 1280px"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0B11] via-transparent to-black/25" />
          <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-center justify-between gap-4">
            <span className="rounded-full glass-panel px-4 py-2 text-xs font-heading font-bold uppercase tracking-[0.2em] text-white">
              Zero Artificial Colors · Vegan · Gluten-Free
            </span>
          </div>
        </motion.div>

        {/* Ingredient cards */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {INGREDIENTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                whileHover={{ y: -5 }}
                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-[#0F1017] p-6 transition-colors hover:border-white/25"
              >
                <div
                  className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full blur-2xl opacity-25 transition-opacity group-hover:opacity-55"
                  style={{ backgroundColor: item.accent }}
                />
                <div
                  className="relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10"
                  style={{ backgroundColor: `${item.accent}1A`, color: item.accent }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <p
                  className="relative z-10 mt-5 text-[11px] font-heading font-bold uppercase tracking-[0.2em]"
                  style={{ color: item.accent }}
                >
                  {item.role}
                </p>
                <h3 className="relative z-10 mt-1.5 font-heading text-xl font-bold text-white">
                  {item.name}
                </h3>
                <p className="relative z-10 mt-2.5 text-sm leading-relaxed text-white/60">
                  {item.detail}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
