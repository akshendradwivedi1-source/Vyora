"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const MOMENTS = [
  {
    title: "Golden Hour Sessions",
    tag: "CAMPAIGN 01",
    caption: "Crisp cans built for sunlit rooftops, weekend drives, and spontaneous studio jams.",
    image: "/images/lifestyle-campaign.jpg",
    span: "lg:col-span-7",
  },
  {
    title: "Sub-Zero Splash",
    tag: "FLAVOUR LAB",
    caption: "High-speed botanical freshness—real citrus oils meet razor-fine carbonation.",
    image: "/images/splash-macro.jpg",
    span: "lg:col-span-5",
  },
];

export function LifestyleSection() {
  return (
    <section className="relative overflow-hidden bg-[#07070B] py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-heading font-bold uppercase tracking-[0.24em] text-[#FF2E88]">
              Culture & Campaigns
            </span>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white">
              Made for the daylight <span className="text-white/45">& afterglow.</span>
            </h2>
          </div>
          <Link
            href="/discover"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-heading font-semibold text-white transition hover:border-[#FF2E88] hover:text-[#FF2E88]"
          >
            Explore Discover Lab
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {MOMENTS.map((moment, idx) => (
            <motion.article
              key={moment.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, delay: idx * 0.12 }}
              className={`group relative overflow-hidden rounded-[32px] border border-white/10 min-h-[360px] lg:min-h-[460px] ${moment.span}`}
            >
              <Image
                src={moment.image}
                alt={moment.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 58vw"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7 sm:p-9">
                <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-[10px] font-heading font-bold uppercase tracking-[0.22em] text-white backdrop-blur-md">
                  {moment.tag}
                </span>
                <h3 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold text-white">
                  {moment.title}
                </h3>
                <p className="mt-2 max-w-md text-sm text-white/75">
                  {moment.caption}
                </p>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Brand vibe metrics */}
        <div className="mt-10 grid grid-cols-2 gap-4 rounded-[28px] border border-white/10 bg-[#0D0E15] p-6 sm:p-8 lg:grid-cols-4">
          {[
            { value: "0g", label: "Added Sugar", color: "#C8FF2E" },
            { value: "140–160", label: "mg Natural Caffeine", color: "#00E5FF" },
            { value: "14–24", label: "Calories per Can", color: "#FF841F" },
            { value: "100%", label: "Recyclable Aluminum", color: "#FF2E88" },
          ].map((stat) => (
            <div key={stat.label} className="text-center lg:text-left">
              <p
                className="font-display text-3xl sm:text-4xl font-extrabold"
                style={{ color: stat.color }}
              >
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-heading font-semibold uppercase tracking-[0.18em] text-white/55">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
