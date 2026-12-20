import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Leaf, Recycle, Sparkles, Zap } from "lucide-react";

const TIMELINE = [
  {
    year: "2024",
    title: "The 4 PM Problem",
    text: "Frustrated by sugar-loaded energy cans and jittery afternoon espresso crashes, our founding team started prototyping clean sparkling infusions in Bandra, Mumbai.",
    accent: "#C8FF2E",
  },
  {
    year: "2025",
    title: "92 Iterations in the Lab",
    text: "We partnered with Indian tea growers and botanical flavourists to dial in the exact harmony of green tea caffeine, L-theanine, yuzu zest, Alphonso mango, and wild hibiscus.",
    accent: "#00E5FF",
  },
  {
    year: "2026",
    title: "Four Signature Frequencies",
    text: "VYORA launches nationwide with Citrus Blast, Berry Rush, Tropical Storm, and Original Energy—packaged in 100% infinitely recyclable slim aluminum cans.",
    accent: "#FF2E88",
  },
];

export default function StoryPage() {
  return (
    <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="max-w-4xl">
          <span className="inline-flex items-center gap-2 text-xs font-heading font-bold uppercase tracking-[0.24em] text-[#C8FF2E]">
            <Sparkles className="h-3.5 w-3.5" /> Our Story
          </span>
          <h1 className="mt-4 font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[0.95] tracking-tight text-white">
            Energy should feel{" "}
            <span className="bg-gradient-to-r from-[#C8FF2E] via-[#00E5FF] to-[#FF841F] bg-clip-text text-transparent">
              electric, never heavy.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-white/70">
            VYORA was founded on a simple obsession: build a sparkling functional drink that tastes extraordinary ice-cold from the can and powers ambitious minds without sugar spikes or synthetic clutter.
          </p>
        </div>

        {/* Full-bleed Studio visual */}
        <div className="relative mt-14 overflow-hidden rounded-[36px] border border-white/10 aspect-[16/8]">
          <Image
            src="/images/brand-story.jpg"
            alt="VYORA aluminum cans in the studio"
            fill
            className="object-cover"
            sizes="(max-width: 1280px) 100vw, 1280px"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07070B]/80 via-transparent to-transparent" />
        </div>

        {/* Timeline */}
        <div className="mt-20 grid gap-6 lg:grid-cols-3">
          {TIMELINE.map((item) => (
            <div
              key={item.year}
              className="rounded-[28px] border border-white/10 bg-[#0D0E15] p-8"
            >
              <span
                className="font-display text-4xl font-extrabold"
                style={{ color: item.accent }}
              >
                {item.year}
              </span>
              <h2 className="mt-4 font-heading text-xl font-bold text-white">
                {item.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-white/65">
                {item.text}
              </p>
            </div>
          ))}
        </div>

        {/* Values */}
        <div className="mt-20 rounded-[36px] border border-white/10 bg-[#0D0E15] p-8 sm:p-12">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Our Formulation Code
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: Zap,
                title: "Functional First",
                text: "Clinically inspired caffeine + L-theanine pairing for sustained alertness.",
                color: "#C8FF2E",
              },
              {
                icon: Leaf,
                title: "Botanical Honesty",
                text: "Natural extracts, zero added sugar, zero artificial food dyes or heavy syrups.",
                color: "#00E5FF",
              },
              {
                icon: Recycle,
                title: "Infinitely Recyclable",
                text: "Sleek 330ml aluminum cans protect freshness and minimize plastic waste.",
                color: "#FF841F",
              },
            ].map((val) => {
              const Icon = val.icon;
              return (
                <div key={val.title} className="rounded-2xl border border-white/10 bg-black/35 p-6">
                  <Icon className="h-6 w-6" style={{ color: val.color }} />
                  <h3 className="mt-4 font-heading text-lg font-bold text-white">{val.title}</h3>
                  <p className="mt-2 text-sm text-white/60">{val.text}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-10">
            <Link
              href="/drinks"
              className="inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-7 py-3.5 font-heading text-sm font-extrabold text-[#070A05] transition hover:bg-white"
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
