"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Beaker,
  CheckCircle2,
  Droplets,
  Flame,
  Leaf,
  Lightbulb,
  Package,
  ShieldCheck,
  Sparkles,
  Sun,
  Zap,
} from "lucide-react";
import { BlossomLayer } from "@/components/home/BlossomLayer";
import { PolaroidCard } from "@/components/home/CameraFlashSection";
import { DancingTeddy } from "@/components/home/DancingTeddy";
import { WaveDivider } from "@/components/home/FunkyGraphics";

const DISCOVERY_STAGES = [
  {
    step: "01",
    title: "Inspiration",
    tag: "Culinary & Culture",
    summary: "Exploring bright fruit pairings, botanical teas, and modern zero-sugar refreshment trends.",
    detail:
      "Rather than copying traditional synthetic energy profiles, we draw inspiration from sparkling citrus spritzes, Indian seasonal fruits like Alphonso mango, floral hibiscus infusions, and crisp Japanese yuzu.",
    bg: "#FFE436",
  },
  {
    step: "02",
    title: "Ingredient Exploration",
    tag: "Sourcing Direction",
    summary: "Selecting recognizable ingredients with distinct taste and functional purpose.",
    detail:
      "Every ingredient listed in our product profiles—green tea caffeine, yerba mate, L-theanine, electrolytes, and fruit essences—is chosen so customers understand both its flavour note and role.",
    bg: "#C8FF2E",
  },
  {
    step: "03",
    title: "Flavour Balancing",
    tag: "Taste Harmony",
    summary: "Balancing tartness, aroma, carbonation, and crisp finish without heavy sugar.",
    detail:
      "The goal is an ice-cold sparkle that tastes layered from the first sip to the dry finish—never syrupy or cloying.",
    bg: "#1FE4D4",
  },
  {
    step: "04",
    title: "Packaging & Transparency",
    tag: "Can & Label",
    summary: "Clear nutrition panels inside bold, recyclable 330ml aluminum packaging.",
    detail:
      "Each flavour carries its own unmistakable visual identity while keeping caffeine, sugar, calorie, and volume stats easy to spot at a glance.",
    bg: "#FFB8D9",
  },
  {
    step: "05",
    title: "Future Innovation",
    tag: "Future Ambition",
    summary: "Planning community-guided seasonal drops and expanded botanical formats.",
    detail:
      "We do not make unverified medical or clinical claims. Future directions include limited-edition flavour voting, caffeine-free sparkling botanicals, and sustainable packaging improvements.",
    bg: "#FFD6BA",
  },
];

const BOTANICALS = [
  {
    name: "Japanese Yuzu",
    role: "Bright Floral Citrus",
    note: "Adds a sharp, fragrant citrus lift distinct from standard lemon or lime.",
    icon: Sun,
    bg: "#FFE436",
  },
  {
    name: "Green Tea + Yerba",
    role: "Plant-Sourced Caffeine",
    note: "Widely appreciated botanical sources delivering smooth everyday alertness.",
    icon: Leaf,
    bg: "#C8FF2E",
  },
  {
    name: "L-Theanine",
    role: "Amino Acid Pairing",
    note: "Naturally found in tea leaves and commonly paired with caffeine in modern drinks.",
    icon: Sparkles,
    bg: "#1FE4D4",
  },
  {
    name: "Hibiscus & Berries",
    role: "Tart Botanical Depth",
    note: "Contributes bright berry aroma and crisp natural acidity.",
    icon: Droplets,
    bg: "#FFB8D9",
  },
  {
    name: "Alphonso & Ginger",
    role: "Tropical Warmth",
    note: "Pairs sweet mango aroma with a subtle, lively ginger finish.",
    icon: Flame,
    bg: "#FFD6BA",
  },
  {
    name: "B-Vitamins & Minerals",
    role: "Everyday Support",
    note: "Clearly listed per 330ml can on each product's nutrition panel.",
    icon: Zap,
    bg: "#FFF9EE",
  },
];

const RITUALS = [
  {
    name: "The Yuzu Studio Spritz",
    base: "Citrus Blast",
    bg: "#C8FF2E",
    steps: "Serve chilled at 4°C over a clear ice cube with a lime peel twist and rosemary sprig.",
  },
  {
    name: "Berry Highball",
    base: "Berry Rush",
    bg: "#FFB8D9",
    steps: "Pour slowly over crushed ice with fresh blackberries and a squeeze of lime.",
  },
  {
    name: "Sunset Mango Cooler",
    base: "Tropical Storm",
    bg: "#FFE436",
    steps: "Rim a tall glass lightly with chili-lime salt, pack with ice, and top with Tropical Storm.",
  },
  {
    name: "Crisp Desk Tonic",
    base: "Original Energy",
    bg: "#1FE4D4",
    steps: "Best straight from the chilled aluminum can when you want clean, dry refreshment.",
  },
];

export default function DiscoverPage() {
  const [stageIdx, setStageIdx] = useState(0);
  const activeStage = DISCOVERY_STAGES[stageIdx];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FFF9EE] text-[#0F3526]">
      <BlossomLayer variant="ingredients" />

      {/* 1. Editorial Discovery Hero */}
      <section className="relative pt-32 pb-16 sm:pb-24 bg-[linear-gradient(155deg,#1FE4D4_0%,#FFF9EE_60%,#FFE436_100%)] funky-dots">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-4xl">
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] funky-shadow-sm -rotate-1">
                <Beaker className="h-3.5 w-3.5 text-[#FF6B1A]" /> Our Discovery · Exploration &amp; Craft
              </span>
              <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[0.94] tracking-tight text-[#0F3526]">
                Curiosity poured into{" "}
                <span className="inline-block rounded-2xl border-2 border-[#0F3526] bg-[#C8FF2E] px-3 py-0.5 rotate-1">
                  every can.
                </span>
              </h1>
              <p className="mt-6 max-w-2xl text-base sm:text-lg font-medium leading-relaxed text-[#0F3526]/85">
                Explore how VYORA approaches flavour inspiration, botanical ingredient discovery, transparent nutrition labelling, and future innovation—without exaggerated claims.
              </p>
            </div>
            <div className="hidden md:block shrink-0">
              <DancingTeddy mood="groove" greeting="Explore with us! 🔬" />
            </div>
          </div>
        </div>
      </section>

      <WaveDivider fill="#FFF9EE" bg="#FFE436" />

      {/* 2. Inspiration & Botanical Exploration Split */}
      <section className="bg-[#FFF9EE] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em]">
              <Lightbulb className="h-3.5 w-3.5" /> Inspiration &amp; Approach
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.0]">
              Started with flavour. Guided by transparency.
            </h2>
            <p className="text-sm sm:text-base font-medium leading-relaxed text-[#0F3526]/80">
              Great beverages start with sensory curiosity: what happens when bright yuzu zest meets floral green tea, or sweet Alphonso mango meets a hint of ginger sparkle? Our discovery mindset treats every flavour as an expressive culinary concept.
            </p>
            <p className="text-sm sm:text-base font-medium leading-relaxed text-[#0F3526]/80">
              We are intentionally honest about where we stand today: VYORA does not claim proprietary clinical trials, medical benefits, or secret lab facilities. Instead, we focus on clear product specifications, thoughtful pairings, and continuous improvement.
            </p>
          </div>
          <div className="lg:col-span-6">
            <PolaroidCard
              src="/images/ingredients-flatlay.jpg"
              alt="Flat-lay of citrus fruits, berries, mango, ginger, and botanical leaves"
              caption="Botanical flavour inspiration & colour palette"
              tag="DISCOVERY"
              tilt={2}
              tapeColor="#C8FF2E"
            />
          </div>
        </div>
      </section>

      <WaveDivider fill="#0F3526" bg="#FFF9EE" />

      {/* 3. Interactive Discovery & Development Timeline */}
      <section className="bg-[#0F3526] py-20 lg:py-24 text-[#FFF9EE] funky-dots-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full border border-[#1FE4D4] bg-[#1FE4D4]/15 px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] text-[#1FE4D4]">
              Interactive Process
            </span>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl font-extrabold">
              Our Discovery Pipeline
            </h2>
          </div>

          <div className="mt-10 flex flex-wrap gap-2.5">
            {DISCOVERY_STAGES.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                onClick={() => setStageIdx(idx)}
                className={`inline-flex items-center gap-2 rounded-full border-2 px-5 py-2.5 font-heading text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                  stageIdx === idx
                    ? "border-[#FFF9EE] bg-[#C8FF2E] text-[#0F3526]"
                    : "border-[#FFF9EE]/25 bg-[#0A241A] text-[#FFF9EE] hover:border-[#FFE436]"
                }`}
              >
                <span>{st.step}</span>
                <span>{st.title}</span>
              </button>
            ))}
          </div>

          <motion.div
            key={activeStage.step}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 rounded-[32px] border-[3px] border-[#0F3526] p-7 sm:p-10 text-[#0F3526] funky-shadow-lg"
            style={{ backgroundColor: activeStage.bg }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-3xl font-extrabold">{activeStage.step}</span>
              <span className="rounded-full border border-[#0F3526] bg-[#FFF9EE] px-3 py-1 text-[10px] font-heading font-extrabold uppercase">
                {activeStage.tag}
              </span>
            </div>
            <h3 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold">
              {activeStage.title}
            </h3>
            <p className="mt-3 text-base font-bold text-[#0F3526]/85">{activeStage.summary}</p>
            <p className="mt-3 max-w-3xl text-sm font-medium leading-relaxed text-[#0F3526]/80">
              {activeStage.detail}
            </p>
          </motion.div>
        </div>
      </section>

      <WaveDivider fill="#FAF1DE" bg="#0F3526" />

      {/* 4. Ingredient Discovery Cards */}
      <section className="bg-[#FAF1DE] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight">
              Ingredient Discovery
            </h2>
            <p className="mt-3 text-sm sm:text-base font-medium text-[#0F3526]/75">
              A clear overview of the signature botanical notes and components featured across our four flavours.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BOTANICALS.map((b, i) => {
              const Icon = b.icon;
              return (
                <motion.div
                  key={b.name}
                  whileHover={{ y: -6, rotate: i % 2 === 0 ? -1 : 1 }}
                  className="rounded-[28px] border-[3px] border-[#0F3526] p-6 funky-shadow"
                  style={{ backgroundColor: b.bg }}
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE]">
                    <Icon className="h-5 w-5 text-[#0F3526]" />
                  </span>
                  <p className="mt-4 text-[10px] font-heading font-extrabold uppercase tracking-[0.2em] text-[#0F3526]/65">
                    {b.role}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-extrabold">{b.name}</h3>
                  <p className="mt-2 text-xs font-medium leading-relaxed text-[#0F3526]/80">
                    {b.note}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <WaveDivider fill="#FFF9EE" bg="#FAF1DE" />

      {/* 5. Quality, Transparency & Visual Moments */}
      <section className="bg-[#FFF9EE] py-20 lg:py-24 funky-dots">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid gap-8 lg:grid-cols-2 items-center">
            <PolaroidCard
              src="/images/splash-macro.jpg"
              alt="Macro sparkling fruit splash"
              caption="Bright carbonation & crisp botanical aroma"
              tag="CRAFT"
              tilt={-2}
              tapeColor="#1FE4D4"
            />
            <PolaroidCard
              src="/images/lifestyle-campaign.jpg"
              alt="VYORA rooftop lifestyle campaign"
              caption="Made for sunlit afternoons & creative sessions"
              tag="CAMPAIGN"
              tilt={2}
              tapeColor="#FFE436"
            />
          </div>

          {/* Honesty & Transparency Matrix */}
          <div className="rounded-[36px] border-[3px] border-[#0F3526] bg-white p-7 sm:p-10 funky-shadow-lg">
            <h2 className="flex items-center gap-2 font-display text-3xl font-extrabold">
              <ShieldCheck className="h-7 w-7 text-[#0F3526]" /> Quality &amp; Transparency Standards
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="rounded-3xl border-2 border-[#0F3526] bg-[#C8FF2E] p-6">
                <h3 className="font-display text-xl font-extrabold">What We Share Clearly</h3>
                <ul className="mt-4 space-y-2.5 text-sm font-medium">
                  <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" /> Full ingredient &amp; nutrition tables per 330ml can</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" /> Exact caffeine, sugar, and calorie figures</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" /> Clear distinction between demo previews and live data</li>
                </ul>
              </div>
              <div className="rounded-3xl border-2 border-[#0F3526] bg-[#FFE436] p-6">
                <h3 className="font-display text-xl font-extrabold">What We Never Fabricate</h3>
                <ul className="mt-4 space-y-2.5 text-sm font-medium">
                  <li className="flex items-start gap-2"><Package className="h-4 w-4 mt-0.5 shrink-0" /> No invented medical, clinical, or curing claims</li>
                  <li className="flex items-start gap-2"><Package className="h-4 w-4 mt-0.5 shrink-0" /> No fake lab certifications or third-party awards</li>
                  <li className="flex items-start gap-2"><Package className="h-4 w-4 mt-0.5 shrink-0" /> No hidden pricing or unverified review metrics</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Zero-Proof Serve Rituals */}
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
              Zero-Proof Serve Rituals
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {RITUALS.map((r, idx) => (
                <motion.div
                  key={r.name}
                  whileHover={{ y: -5, rotate: idx % 2 === 0 ? -1 : 1 }}
                  className="rounded-[28px] border-[3px] border-[#0F3526] p-6 funky-shadow"
                  style={{ backgroundColor: r.bg }}
                >
                  <span className="inline-block rounded-full border border-[#0F3526] bg-[#FFF9EE] px-3 py-0.5 text-[10px] font-heading font-extrabold uppercase">
                    {r.base}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-extrabold">{r.name}</h3>
                  <p className="mt-2 text-xs font-medium leading-relaxed text-[#0F3526]/80">
                    {r.steps}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Future Innovation CTA */}
          <div className="rounded-[36px] border-[3px] border-[#0F3526] bg-[linear-gradient(125deg,#1FE4D4_0%,#C8FF2E_55%,#FFE436_100%)] p-8 sm:p-12 funky-shadow-lg flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <span className="inline-block rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-3.5 py-1 text-[10px] font-heading font-extrabold uppercase tracking-[0.2em]">
                Future Ambition
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold">
                Help shape the next flavour drop.
              </h2>
              <p className="mt-2 text-sm font-medium text-[#0F3526]/85">
                Planned future explorations include caffeine-free sparkling botanicals, limited seasonal fruit drops, and community flavour voting inside VYORA Rewards.
              </p>
            </div>
            <Link
              href="/drinks"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-8 py-4 font-heading text-sm font-extrabold text-[#C8FF2E] funky-shadow-sm hover:bg-[#FF6B1A] hover:text-[#FFF9EE] transition"
            >
              Shop Current Lineup <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
