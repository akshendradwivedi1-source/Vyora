"use client";

import React from "react";
import { Gift, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { DancingTeddy } from "@/components/home/DancingTeddy";
import { CitrusSliceSvg, LimeSliceSvg } from "@/components/home/FunkyGraphics";

export function AuthShowcasePanel({ mode }: { mode: "login" | "signup" }) {
  return (
    <div className="relative hidden lg:flex flex-col justify-between overflow-hidden rounded-[36px] border-[3px] border-[#0F3526] bg-[linear-gradient(145deg,#C8FF2E_0%,#FFE436_52%,#1FE4D4_100%)] p-10 text-[#0F3526] funky-shadow-lg">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 funky-dots opacity-50" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 animate-spin-slow opacity-90">
        <CitrusSliceSvg className="w-28 h-28" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -left-8 bottom-24 animate-wiggle opacity-90">
        <LimeSliceSvg className="w-20 h-20" />
      </div>

      <div className="relative z-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] funky-shadow-sm -rotate-1">
          <Sparkles className="h-3.5 w-3.5 text-[#FF6B1A]" />
          {mode === "signup" ? "Join the Club" : "Welcome Back"}
        </span>

        <h2 className="mt-5 font-display text-4xl xl:text-5xl font-extrabold leading-[0.96] tracking-tight text-[#0F3526]">
          Good Energy.{" "}
          <span className="inline-block rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE] px-3 py-0.5 rotate-1">
            Great Vibes.
          </span>
        </h2>

        <p className="mt-4 max-w-md text-sm font-medium leading-relaxed text-[#0F3526]/85">
          {mode === "signup"
            ? "Create your verified VYORA account to unlock rewards points, save Photo Studio creations, track every shipment live, and check out faster."
            : "Sign in to view your saved orders, active reward coupons, Photo Studio gallery, and personalized VYORA wallpapers."}
        </p>

        <div className="mt-7 space-y-3">
          {[
            {
              icon: Gift,
              title: "50 Welcome Reward Points",
              text: "Earned automatically once your account is verified.",
            },
            {
              icon: Truck,
              title: "Free Pan-India Shipping ₹599+",
              text: "Real Shiprocket hub tracking & Google Maps updates.",
            },
            {
              icon: ShieldCheck,
              title: "Secure Password or Email OTP",
              text: "Protected by Supabase Authentication & RLS.",
            },
          ].map((perk) => {
            const Icon = perk.icon;
            return (
              <div
                key={perk.title}
                className="flex items-start gap-3 rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE]/92 p-3.5 funky-shadow-sm"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#0F3526] bg-[#C8FF2E]">
                  <Icon className="h-4 w-4 text-[#0F3526]" />
                </span>
                <div>
                  <p className="font-heading text-xs font-extrabold text-[#0F3526]">
                    {perk.title}
                  </p>
                  <p className="text-[11px] text-[#0F3526]/70">{perk.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative z-10 mt-8 flex items-end justify-between">
        <span className="rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-4 py-1.5 text-[10px] font-heading font-extrabold uppercase tracking-[0.18em] text-[#FFE436]">
          0g Added Sugar · Crafted in India
        </span>
        <DancingTeddy
          mood="wave"
          greeting={mode === "signup" ? "Join us! 🌸" : "Hey friend! ✨"}
        />
      </div>
    </div>
  );
}
