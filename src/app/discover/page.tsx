"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { PolaroidCard } from "@/components/home/CameraFlashSection";
import { DancingTeddy } from "@/components/home/DancingTeddy";

const RITUALS = [
  {
    name: "The Yuzu Studio Spritz",
    base: "VYORA Citrus Blast",
    bg: "#C8FF2E",
    steps: "Serve ultra-chilled over a clear ice sphere with a fresh lime peel twist and sprig of rosemary.",
  },
  {
    name: "Midnight Berry Highball",
    base: "VYORA Berry Rush",
    bg: "#FFB8D9",
    steps: "Pour slowly over crushed ice with 3 muddled blackberries and a splash of fresh lime juice.",
  },
  {
    name: "Solar Sunset Cooler",
    base: "VYORA Tropical Storm",
    bg: "#FFE436",
    steps: "Rim a tall glass with chili-lime sea salt, pack with ice, add mango slice, and top with Tropical Storm.",
  },
  {
    name: "Glacial Desk Tonic",
    base: "VYORA Original Energy",
    bg: "#1FE4D4",
    steps: "Drink straight from the chilled can at 4°C—clean bergamot and mineral yerba shine best crisp.",
  },
];

export default function DiscoverPage() {
  return (
    <div className="min-h-screen bg-[#FFF9EE] pt-32 pb-24 text-[#0F3526] funky-dots">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#1FE4D4] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] funky-shadow-sm -rotate-1">
              <Sparkles className="h-3.5 w-3.5" /> Discover Lab
            </span>
            <h1 className="mt-4 font-display text-5xl sm:text-6xl font-extrabold tracking-tight text-[#0F3526]">
              Botanicals, rituals &amp; campaigns.
            </h1>
            <p className="mt-4 max-w-2xl text-base font-medium text-[#0F3526]/75">
              Go deeper into how every VYORA can comes alive—from cold-pressed botanical sourcing to zero-proof mocktail rituals.
            </p>
          </div>
          <div className="hidden md:block">
            <DancingTeddy mood="groove" greeting="Mix & sip! 🍍" />
          </div>
        </div>

        {/* Scrapbook Polaroid Gallery */}
        <div className="mt-12 grid gap-8 lg:grid-cols-2 items-center">
          <PolaroidCard
            src="/images/splash-macro.jpg"
            alt="Macro sparkling fruit splash"
            caption="Cold-pressed brightness locked in carbonation"
            tag="EXTRACTION"
            tilt={-2}
            tapeColor="#C8FF2E"
          />
          <PolaroidCard
            src="/images/lifestyle-campaign.jpg"
            alt="VYORA rooftop campaign"
            caption="Golden Hour Series — energy for daylight creators"
            tag="CAMPAIGN"
            tilt={2}
            tapeColor="#FFE436"
          />
        </div>

        {/* Mocktail Rituals */}
        <div className="mt-20">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F3526]">
            Zero-Proof Serve Rituals
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {RITUALS.map((r, idx) => (
              <motion.div
                key={r.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.06 }}
                whileHover={{ y: -6, rotate: idx % 2 === 0 ? -1.5 : 1.5 }}
                className="rounded-[28px] border-[3px] border-[#0F3526] p-6 funky-shadow"
                style={{ backgroundColor: r.bg }}
              >
                <span className="inline-block rounded-full border border-[#0F3526] bg-[#FFF9EE] px-3 py-0.5 text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#0F3526]">
                  {r.base}
                </span>
                <h3 className="mt-4 font-display text-xl font-extrabold text-[#0F3526]">
                  {r.name}
                </h3>
                <p className="mt-3 text-sm font-medium leading-relaxed text-[#0F3526]/80">
                  {r.steps}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mt-16 flex justify-center">
          <Link
            href="/drinks"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-8 py-4 font-heading text-sm font-extrabold text-[#C8FF2E] funky-shadow-sm transition hover:bg-[#FF6B1A] hover:text-[#FFF9EE]"
          >
            Shop All 4 Flavours
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
