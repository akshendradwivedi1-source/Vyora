"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BlossomLayer } from "./BlossomLayer";
import { PolaroidCard } from "./CameraFlashSection";
import { DancingTeddy } from "./DancingTeddy";
import { WaveDivider } from "./FunkyGraphics";

const MOMENTS = [
  {
    title: "Golden Hour Sessions",
    tag: "CAMPAIGN 01",
    caption: "Crisp cans built for sunlit rooftops & spontaneous studio jams.",
    image: "/images/lifestyle-campaign.jpg",
    span: "lg:col-span-7",
    tape: "#FFE436",
    tilt: -2,
  },
  {
    title: "Sub-Zero Splash",
    tag: "FLAVOUR LAB",
    caption: "Real citrus oils meet razor-fine carbonation.",
    image: "/images/splash-macro.jpg",
    span: "lg:col-span-5",
    tape: "#1FE4D4",
    tilt: 2.5,
  },
];

export function LifestyleSection() {
  return (
    <section className="relative overflow-hidden bg-[#FFF9EE] text-[#0F3526]">
      <BlossomLayer variant="lifestyle" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-block rounded-full border-2 border-[#0F3526] bg-[#FF6B1A] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] text-[#FFF9EE] funky-shadow-sm -rotate-1">
              Culture &amp; Campaigns
            </span>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0F3526]">
              Made for daylight{" "}
              <span className="inline-block rounded-2xl border-2 border-[#0F3526] bg-[#FFE436] px-3 py-0.5 rotate-1">
                &amp; afterglow.
              </span>
            </h2>
          </div>
          <Link
            href="/discover"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-6 py-3 font-heading text-sm font-extrabold text-[#C8FF2E] funky-shadow-sm transition hover:bg-[#FF6B1A] hover:text-[#FFF9EE]"
          >
            Explore Discover Lab
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 items-center">
          {MOMENTS.map((moment) => (
            <div key={moment.title} className={moment.span}>
              <PolaroidCard
                src={moment.image}
                alt={moment.title}
                caption={`${moment.title} — ${moment.caption}`}
                tag={moment.tag}
                tilt={moment.tilt}
                tapeColor={moment.tape}
              />
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <DancingTeddy mood="groove" greeting="Click Polaroids! 📸" />
        </div>

        {/* Funky Brand Metrics */}
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { value: "0g", label: "Added Sugar", bg: "#C8FF2E" },
            { value: "140–160", label: "mg Plant Caffeine", bg: "#1FE4D4" },
            { value: "14–24", label: "Calories per Can", bg: "#FFE436" },
            { value: "100%", label: "Recyclable Aluminum", bg: "#FF6B1A", light: true },
          ].map((stat, i) => (
            <div
              key={stat.label}
              className={`rounded-[28px] border-[3px] border-[#0F3526] p-6 text-center lg:text-left funky-shadow transition-transform hover:-translate-y-1 ${
                i % 2 === 0 ? "-rotate-1" : "rotate-1"
              }`}
              style={{ backgroundColor: stat.bg }}
            >
              <p
                className={`font-display text-3xl sm:text-4xl font-extrabold ${
                  stat.light ? "text-[#FFF9EE]" : "text-[#0F3526]"
                }`}
              >
                {stat.value}
              </p>
              <p
                className={`mt-1 text-xs font-heading font-extrabold uppercase tracking-[0.16em] ${
                  stat.light ? "text-[#FFF9EE]/90" : "text-[#0F3526]/75"
                }`}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
      <WaveDivider fill="#1FE4D4" bg="#FFF9EE" />
    </section>
  );
}
