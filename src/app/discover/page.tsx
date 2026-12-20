import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

const RITUALS = [
  {
    name: "The Yuzu Studio Spritz",
    base: "VYORA Citrus Blast",
    color: "#C8FF2E",
    steps: "Serve ultra-chilled over a clear ice sphere with a fresh lime peel twist and sprig of rosemary.",
  },
  {
    name: "Midnight Berry Highball",
    base: "VYORA Berry Rush",
    color: "#FF2E88",
    steps: "Pour slowly over crushed ice with 3 muddled blackberries and a splash of fresh lime juice.",
  },
  {
    name: "Solar Sunset Cooler",
    base: "VYORA Tropical Storm",
    color: "#FF841F",
    steps: "Rim a tall glass with chili-lime sea salt, pack with ice, add mango slice, and top with Tropical Storm.",
  },
  {
    name: "Glacial Desk Tonic",
    base: "VYORA Original Energy",
    color: "#00E5FF",
    steps: "Drink straight from the chilled can at 4°C—clean bergamot and mineral yerba shine best crisp.",
  },
];

export default function DiscoverPage() {
  return (
    <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-2 text-xs font-heading font-bold uppercase tracking-[0.24em] text-[#00E5FF]">
          <Sparkles className="h-3.5 w-3.5" /> Discover Lab
        </span>
        <h1 className="mt-4 font-display text-5xl sm:text-6xl font-extrabold tracking-tight text-white">
          Botanicals, rituals & campaigns.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-white/65">
          Go deeper into how every VYORA can comes alive—from cold-pressed botanical sourcing to zero-proof mocktail rituals you can mix at home.
        </p>

        {/* Gallery */}
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-[32px] border border-white/10 aspect-[16/10]">
            <Image
              src="/images/splash-macro.jpg"
              alt="Macro sparkling fruit splash"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <p className="text-[11px] font-heading font-bold uppercase tracking-[0.2em] text-[#C8FF2E]">
                High-Speed Botanical Extraction
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-white">
                Cold-pressed brightness locked in carbonation.
              </h2>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[32px] border border-white/10 aspect-[16/10]">
            <Image
              src="/images/lifestyle-campaign.jpg"
              alt="VYORA rooftop campaign"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <p className="text-[11px] font-heading font-bold uppercase tracking-[0.2em] text-[#FF841F]">
                Golden Hour Series
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-white">
                Energy designed for daylight creators.
              </h2>
            </div>
          </div>
        </div>

        {/* Mocktail Rituals */}
        <div className="mt-20">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Zero-Proof Serve Rituals
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {RITUALS.map((r) => (
              <div
                key={r.name}
                className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6"
              >
                <span
                  className="inline-block h-2.5 w-10 rounded-full"
                  style={{ backgroundColor: r.color }}
                />
                <h3 className="mt-4 font-heading text-lg font-bold text-white">
                  {r.name}
                </h3>
                <p
                  className="mt-1 text-xs font-heading font-semibold uppercase tracking-wider"
                  style={{ color: r.color }}
                >
                  {r.base}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-white/65">
                  {r.steps}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 flex justify-center">
          <Link
            href="/drinks"
            className="inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-8 py-4 font-heading text-sm font-extrabold text-[#070A05] transition hover:bg-white"
          >
            Shop All 4 Flavours
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
