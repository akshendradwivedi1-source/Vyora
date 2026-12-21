"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Leaf, Recycle, Sparkles, Zap } from "lucide-react";
import { BlossomLayer } from "@/components/home/BlossomLayer";
import { PolaroidCard } from "@/components/home/CameraFlashSection";
import { DancingTeddy } from "@/components/home/DancingTeddy";

const TIMELINE = [
  {
    year: "2024",
    title: "The 4 PM Problem",
    text: "Frustrated by sugar-loaded energy cans and jittery afternoon espresso crashes, our founding team started prototyping clean sparkling infusions in Bandra, Mumbai.",
    bg: "#C8FF2E",
  },
  {
    year: "2025",
    title: "92 Iterations in the Lab",
    text: "We partnered with Indian tea growers and botanical flavourists to dial in the exact harmony of green tea caffeine, L-theanine, yuzu zest, Alphonso mango, and wild hibiscus.",
    bg: "#1FE4D4",
  },
  {
    year: "2026",
    title: "Four Signature Frequencies",
    text: "VYORA launches nationwide with Citrus Blast, Berry Rush, Tropical Storm, and Original Energy—packaged in 100% infinitely recyclable slim aluminum cans.",
    bg: "#FFE436",
  },
];

export default function StoryPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FFF9EE] pt-32 pb-24 text-[#0F3526] funky-dots">
      <BlossomLayer variant="story" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-4xl">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] funky-shadow-sm -rotate-1">
              <Sparkles className="h-3.5 w-3.5 text-[#FF6B1A]" /> Our Story
            </span>
            <h1 className="mt-4 font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[0.95] tracking-tight text-[#0F3526]">
              Energy should feel{" "}
              <span className="inline-block rounded-2xl border-2 border-[#0F3526] bg-[#C8FF2E] px-3 py-0.5 rotate-1">
                electric,
              </span>{" "}
              never heavy.
            </h1>
            <p className="mt-6 max-w-2xl text-base sm:text-lg font-medium leading-relaxed text-[#0F3526]/75">
              VYORA was founded on a simple obsession: build a sparkling functional drink that tastes extraordinary ice-cold from the can and powers ambitious minds without sugar spikes.
            </p>
          </div>
          <div className="hidden md:block">
            <DancingTeddy mood="wave" greeting="Our story! 📸" />
          </div>
        </div>

        {/* Scrapbook Polaroid Studio Gallery */}
        <div className="mt-14 grid gap-8 lg:grid-cols-2 items-center">
          <PolaroidCard
            src="/images/brand-story.jpg"
            alt="VYORA aluminum cans in the studio"
            caption="Crafted in small batches · Bandra Lab"
            tag="POLAROID #01"
            tilt={-2}
            tapeColor="#FFB8D9"
          />
          <PolaroidCard
            src="/images/ingredients-flatlay.jpg"
            alt="Fresh botanical ingredients for VYORA"
            caption="Real yuzu, Alphonso mango & green tea"
            tag="POLAROID #02"
            tilt={2}
            tapeColor="#C8FF2E"
          />
        </div>

        {/* Timeline */}
        <div className="mt-20 grid gap-6 lg:grid-cols-3">
          {TIMELINE.map((item, idx) => (
            <motion.div
              key={item.year}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.08 }}
              whileHover={{ y: -6, rotate: idx % 2 === 0 ? -1 : 1 }}
              className="rounded-[32px] border-[3px] border-[#0F3526] p-8 funky-shadow"
              style={{ backgroundColor: item.bg }}
            >
              <span className="inline-block rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-1 font-display text-2xl font-extrabold text-[#0F3526]">
                {item.year}
              </span>
              <h2 className="mt-4 font-display text-2xl font-extrabold text-[#0F3526]">
                {item.title}
              </h2>
              <p className="mt-2.5 text-sm font-medium leading-relaxed text-[#0F3526]/80">
                {item.text}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Values */}
        <div className="mt-20 rounded-[36px] border-[3px] border-[#0F3526] bg-[#0F3526] p-8 sm:p-12 text-[#FFF9EE] funky-shadow-lg">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#FFE436]">
            Our Formulation Code
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: Zap,
                title: "Functional First",
                text: "Clinically inspired caffeine + L-theanine pairing for sustained alertness.",
                bg: "#C8FF2E",
              },
              {
                icon: Leaf,
                title: "Botanical Honesty",
                text: "Natural extracts, zero added sugar, zero artificial food dyes or heavy syrups.",
                bg: "#1FE4D4",
              },
              {
                icon: Recycle,
                title: "Infinitely Recyclable",
                text: "Sleek 330ml aluminum cans protect freshness and minimize plastic waste.",
                bg: "#FFB8D9",
              },
            ].map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="rounded-3xl border-2 border-[#0F3526] p-6 text-[#0F3526]"
                  style={{ backgroundColor: val.bg }}
                >
                  <Icon className="h-6 w-6 text-[#0F3526]" />
                  <h3 className="mt-4 font-display text-lg font-extrabold">{val.title}</h3>
                  <p className="mt-2 text-sm font-medium text-[#0F3526]/80">{val.text}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-10">
            <Link
              href="/drinks"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-7 py-3.5 font-heading text-sm font-extrabold text-[#0F3526] funky-shadow-sm transition hover:bg-[#C8FF2E]"
            >
              Taste the Lineup
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
