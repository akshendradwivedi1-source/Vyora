"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  Eye,
  HeartHandshake,
  Leaf,
  Recycle,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { BlossomLayer } from "@/components/home/BlossomLayer";
import { PolaroidCard } from "@/components/home/CameraFlashSection";
import { DancingTeddy } from "@/components/home/DancingTeddy";
import { CitrusSliceSvg, WaveDivider } from "@/components/home/FunkyGraphics";

const TIMELINE_ITEMS = [
  {
    id: "concept",
    phase: "Foundation",
    status: "Achieved",
    title: "The Energy Drink Rethink",
    summary:
      "VYORA began with a straightforward creative observation: most energy drinks felt either overly syrupy and aggressive or overly plain and forgettable.",
    detail:
      "We set out to design a modern botanical beverage brand that combines crisp zero-added-sugar positioning, expressive fruit flavour profiles, and joyful visual design—something people genuinely feel good holding on a desk, in a studio, or on a rooftop.",
    bg: "#C8FF2E",
  },
  {
    id: "signature-four",
    phase: "Launch Direction",
    status: "Current",
    title: "Four Signature Flavour Worlds",
    summary:
      "Citrus Blast, Berry Rush, Tropical Storm, and Original Energy establish four distinct moods and colour identities.",
    detail:
      "Each product pairs its own visual identity, interactive 3D can showcase, transparent nutrition breakdown, and pack sizing—single cans to sample, 4-packs to share, and 12-can cases for daily momentum.",
    bg: "#1FE4D4",
  },
  {
    id: "digital-experience",
    phase: "Brand World",
    status: "Current",
    title: "An Interactive Digital Storefront",
    summary:
      "Beyond a standard catalogue, we built VYORA as an interactive lifestyle platform with 3D cans, Personal Studio, and Rewards.",
    detail:
      "Visitors can inspect cans in 3D, customize wallpapers or Polaroid memories in Personal Studio, earn loyalty rewards on verified purchases, and follow real order tracking once dispatched.",
    bg: "#FFE436",
  },
  {
    id: "seasonal-ambition",
    phase: "Next Chapter",
    status: "Future Ambition",
    title: "Seasonal Botanical Drops & Community",
    summary:
      "Exploring limited-run regional fruit pairings, offline tasting pop-ups, and creator collaborations across India.",
    detail:
      "These are planned ambitions—not yet launched. As VYORA grows with our community, we intend to let loyal members vote on future seasonal flavours through VYORA Rewards.",
    bg: "#FFB8D9",
  },
];

const VALUES = [
  {
    icon: Leaf,
    title: "Ingredient Honesty",
    text: "Plain-English ingredient explanations and clear nutrition tables on every product page—no mystery blends or exaggerated promises.",
    bg: "#C8FF2E",
  },
  {
    icon: Zap,
    title: "Playful Craft",
    text: "We believe functional drinks don't need sterile corporate packaging. Bold colour, art, and personality belong in everyday rituals.",
    bg: "#FFE436",
  },
  {
    icon: Recycle,
    title: "Recyclable by Design",
    text: "Our slim 330ml aluminum can concept focuses on keeping refreshment crisp while prioritizing widely recyclable materials.",
    bg: "#1FE4D4",
  },
  {
    icon: ShieldCheck,
    title: "Respect for Trust",
    text: "We distinguish clearly between current product details, sample preview content, and future ambitions across the entire platform.",
    bg: "#FFB8D9",
  },
];

export default function StoryPage() {
  const [activeMilestoneId, setActiveMilestoneId] = useState(TIMELINE_ITEMS[0].id);
  const activeMilestone =
    TIMELINE_ITEMS.find((m) => m.id === activeMilestoneId) ?? TIMELINE_ITEMS[0];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FFF9EE] text-[#0F3526]">
      <BlossomLayer variant="story" />

      {/* 1. Editorial Hero */}
      <section className="relative pt-32 pb-16 sm:pb-24 funky-dots">
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute right-10 top-28 animate-spin-slow opacity-85"
        >
          <CitrusSliceSvg className="w-24 h-24" />
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-4xl">
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] funky-shadow-sm -rotate-1">
                <Sparkles className="h-3.5 w-3.5 text-[#FF6B1A]" /> Our Story · The VYORA Manifesto
              </span>
              <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[0.94] tracking-tight text-[#0F3526]">
                Energy should feel{" "}
                <span className="inline-block rounded-2xl border-2 border-[#0F3526] bg-[#C8FF2E] px-3 py-0.5 rotate-1">
                  alive,
                </span>{" "}
                never heavy.
              </h1>
              <p className="mt-6 max-w-2xl text-base sm:text-lg font-medium leading-relaxed text-[#0F3526]/80">
                VYORA is built around one simple idea: modern sparkling energy should taste bright, look joyful, stay transparent about what goes inside, and never feel stuck in the past.
              </p>
            </div>
            <div className="hidden md:block shrink-0">
              <DancingTeddy mood="wave" greeting="Read our story! 📖" />
            </div>
          </div>
        </div>
      </section>

      <WaveDivider fill="#FAF1DE" bg="#FFF9EE" />

      {/* 2. Brand Origin & Why We Established VYORA */}
      <section className="bg-[#FAF1DE] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <PolaroidCard
              src="/images/brand-story.jpg"
              alt="VYORA slim aluminum beverage cans in studio presentation"
              caption="Four signature moods · Built for modern daylight"
              tag="ORIGIN"
              tilt={-2}
              tapeColor="#FFB8D9"
            />
          </div>
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block rounded-full border-2 border-[#0F3526] bg-[#1FE4D4] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em]">
              Why VYORA Exists
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.0] tracking-tight">
              Outgrowing syrupy cans &amp; afternoon crashes.
            </h2>
            <p className="text-sm sm:text-base font-medium leading-relaxed text-[#0F3526]/80">
              When we looked at the everyday beverage shelf, we saw two extremes: aggressive, neon-dark energy drinks loaded with sugar, or plain caffeinated drinks that felt lifeless. Neither matched the energy of designers, founders, students, runners, and creators building things today.
            </p>
            <p className="text-sm sm:text-base font-medium leading-relaxed text-[#0F3526]/80">
              VYORA was created as the bright middle ground—sparkling botanical refreshment combining clean flavor direction, crisp zero-added-sugar positioning, and an unapologetically colourful visual world.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE] p-4">
                <p className="font-display text-2xl font-extrabold text-[#0F3526]">4</p>
                <p className="text-xs font-bold text-[#0F3526]/65">Distinct Flavour Identities</p>
              </div>
              <div className="rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE] p-4">
                <p className="font-display text-2xl font-extrabold text-[#0F3526]">0g</p>
                <p className="text-xs font-bold text-[#0F3526]/65">Added Sugar Positioning</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider fill="#FFF9EE" bg="#FAF1DE" />

      {/* 3. Philosophy, Mission & Vision */}
      <section className="bg-[#FFF9EE] py-20 lg:py-24 funky-dots">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] funky-shadow-sm">
              What Guides Us
            </span>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl font-extrabold tracking-tight">
              Philosophy, Mission &amp; Vision
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {[
              {
                icon: Compass,
                label: "Our Philosophy",
                text: "Refreshing energy should elevate your mood without overwhelming your senses. Every flavour, colour, animation, and label is designed to feel optimistic, clear, and honest.",
                bg: "#C8FF2E",
              },
              {
                icon: Target,
                label: "Our Mission",
                text: "To craft sparkling botanical beverage experiences that pair expressive fruit taste with transparent nutrition details and a genuinely fun digital brand ecosystem.",
                bg: "#1FE4D4",
              },
              {
                icon: Eye,
                label: "Our Vision",
                text: "To grow into India's most loved creative functional beverage community—where flavour innovation, sustainable packaging, and playful design meet.",
                bg: "#FFE436",
              },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: i * 0.08 }}
                  whileHover={{ y: -6 }}
                  className="rounded-[32px] border-[3px] border-[#0F3526] p-7 funky-shadow"
                  style={{ backgroundColor: card.bg }}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE]">
                    <Icon className="h-6 w-6 text-[#0F3526]" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-extrabold">{card.label}</h3>
                  <p className="mt-3 text-sm font-medium leading-relaxed text-[#0F3526]/85">
                    {card.text}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <WaveDivider fill="#0F3526" bg="#FFF9EE" />

      {/* 4. Interactive Brand Timeline (Achievements vs Future Ambitions) */}
      <section className="bg-[#0F3526] py-20 lg:py-24 text-[#FFF9EE] funky-dots-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block rounded-full border border-[#FFE436] bg-[#FFE436]/15 px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] text-[#FFE436]">
                Journey &amp; Roadmap
              </span>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl font-extrabold text-[#FFF9EE]">
                Where We Are &amp; Where We’re Headed
              </h2>
            </div>
            <p className="text-xs font-semibold text-[#FFF9EE]/65">
              Click any chapter to explore — clearly separating current reality from future ambitions.
            </p>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TIMELINE_ITEMS.map((item) => {
              const selected = item.id === activeMilestone.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveMilestoneId(item.id)}
                  className={`rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                    selected
                      ? "border-[#FFF9EE] bg-[#FFF9EE] text-[#0F3526] funky-shadow-sm"
                      : "border-[#FFF9EE]/20 bg-[#0A241A] text-[#FFF9EE] hover:border-[#C8FF2E]"
                  }`}
                >
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-heading font-extrabold uppercase ${
                      item.status === "Future Ambition"
                        ? "bg-[#FFB8D9] text-[#0F3526]"
                        : "bg-[#C8FF2E] text-[#0F3526]"
                    }`}
                  >
                    {item.status}
                  </span>
                  <p className="mt-2 font-display text-base font-extrabold">{item.title}</p>
                  <p className={`mt-1 text-[11px] ${selected ? "text-[#0F3526]/65" : "text-[#FFF9EE]/60"}`}>
                    {item.phase}
                  </p>
                </button>
              );
            })}
          </div>

          <motion.div
            key={activeMilestone.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 rounded-[32px] border-[3px] border-[#0F3526] p-7 sm:p-10 text-[#0F3526] funky-shadow-lg"
            style={{ backgroundColor: activeMilestone.bg }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-heading text-xs font-extrabold uppercase tracking-[0.2em]">
                {activeMilestone.phase}
              </span>
              <span className="rounded-full border border-[#0F3526] bg-[#FFF9EE] px-3 py-0.5 text-[10px] font-heading font-extrabold uppercase">
                {activeMilestone.status}
              </span>
            </div>
            <h3 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold">
              {activeMilestone.title}
            </h3>
            <p className="mt-3 text-base font-bold text-[#0F3526]/85">
              {activeMilestone.summary}
            </p>
            <p className="mt-3 max-w-3xl text-sm font-medium leading-relaxed text-[#0F3526]/80">
              {activeMilestone.detail}
            </p>
          </motion.div>
        </div>
      </section>

      <WaveDivider fill="#FFF9EE" bg="#0F3526" />

      {/* 5. Core Values & Customer Promise */}
      <section className="bg-[#FFF9EE] py-20 lg:py-24 funky-dots">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <div>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight">
              Our Core Values
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {VALUES.map((val, idx) => {
                const Icon = val.icon;
                return (
                  <motion.div
                    key={val.title}
                    whileHover={{ y: -6, rotate: idx % 2 === 0 ? -1 : 1 }}
                    className="rounded-[28px] border-[3px] border-[#0F3526] p-6 funky-shadow"
                    style={{ backgroundColor: val.bg }}
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE]">
                      <Icon className="h-5 w-5 text-[#0F3526]" />
                    </span>
                    <h3 className="mt-4 font-display text-xl font-extrabold">{val.title}</h3>
                    <p className="mt-2 text-xs font-medium leading-relaxed text-[#0F3526]/80">
                      {val.text}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Customer Promise Banner */}
          <div className="rounded-[36px] border-[3px] border-[#0F3526] bg-[#0F3526] p-8 sm:p-12 text-[#FFF9EE] funky-shadow-lg">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] text-[#0F3526]">
                  <HeartHandshake className="h-3.5 w-3.5" /> Our Customer Promise
                </span>
                <h2 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold text-[#FFF9EE]">
                  Clear labels, honest tracking &amp; zero hype.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#FFF9EE]/80 leading-relaxed">
                  Whether it is your very first single can or a 12-can case, we promise transparent pricing in INR, secure checkout verification, honest order tracking updates, and clear separation between live features and future ambitions.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 self-end">
                <Link
                  href="/drinks"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-7 py-3.5 font-heading text-sm font-extrabold text-[#0F3526] hover:bg-[#C8FF2E] transition"
                >
                  Explore Drinks <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/discover"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#FFF9EE] px-7 py-3.5 font-heading text-sm font-extrabold text-[#FFF9EE] hover:bg-[#FFF9EE] hover:text-[#0F3526] transition"
                >
                  Visit Our Discovery
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
