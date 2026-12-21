"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Leaf, ShieldCheck, Zap } from "lucide-react";
import { BlossomLayer } from "./BlossomLayer";
import { CameraFlashTrigger, PolaroidCard } from "./CameraFlashSection";
import { LimeSliceSvg, SunburstSticker, WaveDivider } from "./FunkyGraphics";

const PILLARS = [
  {
    icon: Zap,
    title: "Clean Velocity",
    text: "140–160mg of natural green tea & yerba caffeine paired with L-theanine for steady, sharp momentum.",
    bg: "#C8FF2E",
  },
  {
    icon: Leaf,
    title: "Real Botanicals",
    text: "Cold-pressed fruit essences, hibiscus, yuzu, and young ginger—never heavy syrups or artificial dyes.",
    bg: "#1FE4D4",
  },
  {
    icon: ShieldCheck,
    title: "Zero Sugar Crash",
    text: "0g added sugar, under 25 kcal per 330ml can, fortified with electrolytes and essential B-vitamins.",
    bg: "#FFE436",
  },
];

export function BrandStorySection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(".vyora-story-reveal", {
        y: 38,
        opacity: 0,
        duration: 0.78,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });

      gsap.to(".vyora-story-image", {
        yPercent: -6,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#0F3526] text-[#FFF9EE] funky-dots-light"
    >
      <CameraFlashTrigger />
      <BlossomLayer variant="story" />
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left editorial copy */}
          <div className="lg:col-span-6">
            <span className="vyora-story-reveal inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FF6B1A] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] text-[#FFF9EE] -rotate-2">
              Our Story · Fresh Outta India
            </span>
            <h2 className="vyora-story-reveal mt-5 font-display text-4xl sm:text-5xl lg:text-[3.7rem] font-extrabold leading-[0.95] tracking-tight text-[#FFF9EE]">
              Built for people who{" "}
              <span className="inline-block rounded-2xl border-2 border-[#0F3526] bg-[#C8FF2E] px-3 py-0.5 text-[#0F3526] rotate-1">
                outgrow
              </span>{" "}
              boring caffeine.
            </h2>
            <p className="vyora-story-reveal mt-6 text-base font-medium leading-relaxed text-[#FFF9EE]/80">
              Old-school energy drinks felt syrupy and stuck in 2005. Coffee left us wired then crashed by 4 PM. So we spent fourteen months pairing bright botanical extracts with precision nootropic ratios.
            </p>
            <p className="vyora-story-reveal mt-4 text-base font-medium leading-relaxed text-[#FFF9EE]/80">
              The result is <strong className="text-[#FFE436]">VYORA</strong>—fun, vibrant refreshment that tastes like a craft mocktail and fuels like clean sunshine.
            </p>

            <div className="vyora-story-reveal mt-8 grid gap-4 sm:grid-cols-3">
              {PILLARS.map((pillar, i) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className={`rounded-3xl border-2 border-[#0F3526] p-4 text-[#0F3526] funky-shadow-sm transition-transform hover:-translate-y-1 ${
                      i === 1 ? "rotate-1" : "-rotate-1"
                    }`}
                    style={{ backgroundColor: pillar.bg }}
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#0F3526] bg-[#FFF9EE]">
                      <Icon className="h-4 w-4 text-[#0F3526]" />
                    </div>
                    <h3 className="mt-3 font-heading text-sm font-extrabold">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium leading-relaxed text-[#0F3526]/80">
                      {pillar.text}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="vyora-story-reveal mt-9">
              <Link
                href="/story"
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-7 py-3.5 font-heading text-sm font-extrabold text-[#0F3526] funky-shadow-sm transition hover:bg-[#C8FF2E] hover:-translate-y-0.5"
              >
                Read the full VYORA story
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right playful Polaroid scrapbook frame */}
          <div className="relative lg:col-span-6">
            <div className="absolute -top-6 -right-3 z-20 hidden sm:block">
              <SunburstSticker
                label="92 TEST"
                sublabel="BATCHES"
                bg="#FF6B1A"
                text="#FFF9EE"
              />
            </div>
            <div className="absolute -bottom-6 -left-4 z-20 hidden sm:block animate-wiggle">
              <LimeSliceSvg className="w-20 h-20 drop-shadow-[3px_4px_0px_#0F3526]" />
            </div>

            <div className="vyora-story-image">
              <PolaroidCard
                src="/images/brand-story.jpg"
                alt="Rows of brushed aluminum VYORA beverage cans in a craft studio"
                caption="14 months · 92 iterations · 1 wild spark."
                tag="STUDIO SNAP"
                tilt={-2.5}
                tapeColor="#FFB8D9"
              />
            </div>
          </div>
        </div>
      </div>
      <WaveDivider fill="#FAF1DE" bg="#0F3526" />
    </section>
  );
}
