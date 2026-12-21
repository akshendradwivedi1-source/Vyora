"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { CitrusSliceSvg, WaveDivider } from "./FunkyGraphics";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const { pushToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, source: "homepage" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Could not subscribe right now.");
        return;
      }
      setStatus("success");
      setMessage(data.message || "Welcome to VYORA! Check your inbox for drops.");
      setEmail("");
      pushToast("You're on the VYORA Drop List!");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#FFF9EE]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="relative overflow-hidden rounded-[40px] border-[3px] border-[#0F3526] bg-[linear-gradient(125deg,#FFE436_0%,#FF6B1A_55%,#C8FF2E_100%)] p-8 sm:p-12 lg:p-16 funky-shadow-lg">
          <div className="pointer-events-none hidden md:block absolute -left-8 -bottom-8 animate-spin-slow opacity-90">
            <CitrusSliceSvg className="w-28 h-28" />
          </div>
          <div className="pointer-events-none hidden md:block absolute -right-8 -top-8 animate-wiggle opacity-90">
            <CitrusSliceSvg className="w-28 h-28" />
          </div>

          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-1.5 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] text-[#0F3526] funky-shadow-sm -rotate-1">
              <Sparkles className="h-3.5 w-3.5 text-[#FF6B1A]" />
              First Drop Access
            </span>
            <h2 className="mt-5 font-display text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight text-[#0F3526]">
              Get limited flavours &amp; secret pop-ups first.
            </h2>
            <p className="mt-4 text-sm sm:text-base font-medium text-[#0F3526]/85">
              Join the VYORA crew for early seasonal drops, exclusive tasting invites, and 10% off your first 12-can case.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row"
              noValidate
            >
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === "error") setStatus("idle");
                }}
                placeholder="you@domain.com"
                aria-label="Email address"
                className="flex-1 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-6 py-4 text-sm font-medium text-[#0F3526] placeholder:text-[#0F3526]/45 focus:border-[#0F3526] focus:outline-none funky-shadow-sm"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-7 py-4 font-heading text-sm font-extrabold text-[#C8FF2E] funky-shadow-sm transition hover:bg-[#1FE4D4] hover:text-[#0F3526] cursor-pointer disabled:opacity-60"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Joining...
                  </>
                ) : (
                  <>
                    Join the Crew
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {status === "success" && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] px-4 py-1.5 text-sm font-bold text-[#0F3526]">
                <CheckCircle2 className="h-4 w-4" />
                {message}
              </p>
            )}
            {status === "error" && (
              <p className="mt-4 inline-block rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-1 text-sm font-bold text-rose-600">
                {message}
              </p>
            )}

            <p className="mt-4 text-xs font-bold text-[#0F3526]/65">
              Zero spam. Good vibes only. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </div>
      <WaveDivider fill="#0F3526" bg="#FFF9EE" />
    </section>
  );
}
