"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Camera, Palette, Sparkles, Wand2 } from "lucide-react";
import { BlossomLayer } from "@/components/home/BlossomLayer";
import { DancingTeddy } from "@/components/home/DancingTeddy";

export default function PersonalStudioHubPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(150deg,#FFF9EE_0%,#FFE436_48%,#FFB8D9_100%)] pt-32 pb-24 text-[#0F3526]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 funky-dots" />
      <BlossomLayer variant="hero" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-1.5 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] funky-shadow-sm -rotate-1">
            <Wand2 className="h-3.5 w-3.5 text-[#FF6B1A]" /> VYORA Personal Studio
          </span>
          <h1 className="mt-4 font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-[#0F3526]">
            Make VYORA{" "}
            <span className="inline-block rounded-2xl border-2 border-[#0F3526] bg-[#C8FF2E] px-3 py-0.5 rotate-1">
              Yours.
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base font-medium text-[#0F3526]/80">
            Customise your website backdrop in Wallpaper Studio or snap, style, and save VYORA Polaroid moments in Photo Studio.
          </p>
        </div>

        {/* Two large interactive Studio cards */}
        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {/* Wallpaper Studio Card */}
          <motion.div
            whileHover={{ y: -8, rotate: -1 }}
            transition={{ type: "spring", stiffness: 280, damping: 20 }}
            className="flex flex-col justify-between rounded-[36px] border-[3px] border-[#0F3526] bg-[#1FE4D4] p-8 sm:p-10 funky-shadow-lg"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE] funky-shadow-sm">
                  <Palette className="h-7 w-7 text-[#0F3526]" />
                </span>
                <span className="rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-3.5 py-1 text-[11px] font-heading font-extrabold uppercase">
                  6 Collections
                </span>
              </div>

              <h2 className="mt-6 font-display text-3xl sm:text-4xl font-extrabold text-[#0F3526]">
                Wallpaper Studio
              </h2>
              <p className="mt-3 text-sm sm:text-base font-medium leading-relaxed text-[#0F3526]/85">
                Switch between Tropical Paradise, Funky Pop, Floral Dreams, Neon Vibes, or upload your own personal background across the whole site or a single page.
              </p>

              <ul className="mt-5 grid grid-cols-2 gap-2 text-xs font-heading font-bold">
                <li className="rounded-xl border border-[#0F3526] bg-[#FFF9EE]/85 px-3 py-2">
                  ✨ Built-in Themes
                </li>
                <li className="rounded-xl border border-[#0F3526] bg-[#FFF9EE]/85 px-3 py-2">
                  🎨 Solids &amp; Gradients
                </li>
                <li className="rounded-xl border border-[#0F3526] bg-[#FFF9EE]/85 px-3 py-2">
                  🖼️ Personal Uploads
                </li>
                <li className="rounded-xl border border-[#0F3526] bg-[#FFF9EE]/85 px-3 py-2">
                  ☁️ Syncs to Account
                </li>
              </ul>
            </div>

            <Link
              href="/studio/wallpaper"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-7 py-4 font-heading text-sm font-extrabold text-[#C8FF2E] funky-shadow-sm transition hover:bg-[#FFE436] hover:text-[#0F3526]"
            >
              Open Wallpaper Studio
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          {/* Photo Studio Card */}
          <motion.div
            whileHover={{ y: -8, rotate: 1 }}
            transition={{ type: "spring", stiffness: 280, damping: 20 }}
            className="flex flex-col justify-between rounded-[36px] border-[3px] border-[#0F3526] bg-[#C8FF2E] p-8 sm:p-10 funky-shadow-lg"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE] funky-shadow-sm">
                  <Camera className="h-7 w-7 text-[#FF6B1A]" />
                </span>
                <span className="rounded-full border-2 border-[#0F3526] bg-[#FFB8D9] px-3.5 py-1 text-[11px] font-heading font-extrabold uppercase">
                  Camera + Cans
                </span>
              </div>

              <h2 className="mt-6 font-display text-3xl sm:text-4xl font-extrabold text-[#0F3526]">
                Photo Studio
              </h2>
              <p className="mt-3 text-sm sm:text-base font-medium leading-relaxed text-[#0F3526]/85">
                Upload or capture a photo, drop actual VYORA cans into the scene, layer blossoms, stickers &amp; Polaroid frames, and save to My Creations.
              </p>

              <ul className="mt-5 grid grid-cols-2 gap-2 text-xs font-heading font-bold">
                <li className="rounded-xl border border-[#0F3526] bg-[#FFF9EE]/85 px-3 py-2">
                  📸 Live Camera Capture
                </li>
                <li className="rounded-xl border border-[#0F3526] bg-[#FFF9EE]/85 px-3 py-2">
                  🥫 Actual VYORA Cans
                </li>
                <li className="rounded-xl border border-[#0F3526] bg-[#FFF9EE]/85 px-3 py-2">
                  🌸 Stickers &amp; Frames
                </li>
                <li className="rounded-xl border border-[#0F3526] bg-[#FFF9EE]/85 px-3 py-2">
                  💾 Save &amp; Attach to Order
                </li>
              </ul>
            </div>

            <Link
              href="/studio/photo"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-7 py-4 font-heading text-sm font-extrabold text-[#FFE436] funky-shadow-sm transition hover:bg-[#FF6B1A] hover:text-[#FFF9EE]"
            >
              Open Photo Studio
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>

        <div className="mt-10 flex flex-col items-center gap-3">
          <DancingTeddy mood="wave" greeting="Create something iconic! ✨" />
          <Link
            href="/account"
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-5 py-2 text-xs font-heading font-extrabold text-[#0F3526] funky-shadow-sm hover:bg-[#FFE436]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FF6B1A]" /> View My Creations Gallery
          </Link>
        </div>
      </div>
    </div>
  );
}
