"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Leaf, ShieldCheck, Zap } from "lucide-react";

const PILLARS = [
  {
    icon: Zap,
    title: "Clean Velocity",
    text: "140–160mg of natural green tea & yerba caffeine paired with L-theanine for steady, sharp momentum.",
    accent: "#C8FF2E",
  },
  {
    icon: Leaf,
    title: "Real Botanicals",
    text: "Cold-pressed fruit essences, hibiscus, yuzu, and young ginger—never heavy syrups or artificial dyes.",
    accent: "#00E5FF",
  },
  {
    icon: ShieldCheck,
    title: "Zero Sugar Crash",
    text: "0g added sugar, under 25 kcal per 330ml can, fortified with electrolytes and essential B-vitamins.",
    accent: "#FF2E88",
  },
];

export function BrandStorySection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(".vyora-story-reveal", {
        y: 42,
        opacity: 0,
        duration: 0.85,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });

      gsap.to(".vyora-story-image", {
        yPercent: -8,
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
      className="relative overflow-hidden bg-[#07070B] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left editorial copy */}
          <div className="lg:col-span-6">
            <span className="vyora-story-reveal inline-block text-xs font-heading font-bold uppercase tracking-[0.24em] text-[#C8FF2E]">
              Our Story · Born in Mumbai
            </span>
            <h2 className="vyora-story-reveal mt-4 font-display text-4xl sm:text-5xl lg:text-[3.7rem] font-extrabold leading-[0.98] tracking-tight text-white">
              Built for people who{" "}
              <span className="bg-gradient-to-r from-[#C8FF2E] via-[#00E5FF] to-[#FF2E88] bg-clip-text text-transparent">
                outgrow ordinary caffeine.
              </span>
            </h2>
            <p className="vyora-story-reveal mt-6 text-base leading-relaxed text-white/70">
              Traditional energy drinks felt loud, syrupy, and stuck in 2005. Coffee left us wired then drained by 4 PM. So in a small tasting studio in Bandra, we spent fourteen months pairing bright botanical extracts with precision nootropic ratios.
            </p>
            <p className="vyora-story-reveal mt-4 text-base leading-relaxed text-white/70">
              The result is <strong className="text-white">VYORA</strong>—architectural refreshment designed to taste like a craft mocktail and perform like a clean focus tool.
            </p>

            <div className="vyora-story-reveal mt-8 grid gap-4 sm:grid-cols-3">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <Icon className="h-5 w-5" style={{ color: pillar.accent }} />
                    <h3 className="mt-3 font-heading text-sm font-bold text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/55">
                      {pillar.text}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="vyora-story-reveal mt-8">
              <Link
                href="/story"
                className="inline-flex items-center gap-2 font-heading text-sm font-bold text-[#C8FF2E] transition hover:text-white"
              >
                Read the full VYORA story
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right parallax studio image */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[#0D0E15] aspect-[16/12]">
              <div className="vyora-story-image relative h-[116%] w-full -top-[4%]">
                <Image
                  src="/images/brand-story.jpg"
                  alt="Rows of brushed aluminum VYORA beverage cans in a futuristic craft studio"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07070B]/85 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between rounded-2xl glass-panel p-4">
                <div>
                  <p className="text-[10px] font-heading font-bold uppercase tracking-[0.22em] text-[#C8FF2E]">
                    Crafted in Small Batches
                  </p>
                  <p className="mt-1 font-heading text-lg font-bold text-white">
                    14 months. 92 taste iterations. 1 signature spark.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
