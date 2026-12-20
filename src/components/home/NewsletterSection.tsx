"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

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
    <section className="relative overflow-hidden bg-[#07070B] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[36px] border border-white/15 p-8 sm:p-12 lg:p-16 animate-gradient-slow bg-[linear-gradient(125deg,#122911,#0B1A2D,#2B0E2B,#291408)]">
          {/* Decorative glow */}
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#C8FF2E]/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#FF2E88]/25 blur-3xl" />

          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-4 py-1.5 text-[11px] font-heading font-bold uppercase tracking-[0.22em] text-[#C8FF2E]">
              <Sparkles className="h-3.5 w-3.5" />
              First Drop Access
            </span>
            <h2 className="mt-5 font-display text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight text-white">
              Get limited flavours & secret pop-ups first.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-white/75">
              Join the VYORA insider list for 10% off your first 12-can case, early seasonal releases, and invites to tasting sessions across India.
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
                className="flex-1 rounded-full border border-white/20 bg-black/45 px-6 py-4 text-sm text-white placeholder:text-white/45 focus:border-[#C8FF2E] focus:outline-none backdrop-blur-md"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C8FF2E] px-7 py-4 font-heading text-sm font-extrabold text-[#070A05] transition hover:bg-white cursor-pointer disabled:opacity-60"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Joining...
                  </>
                ) : (
                  <>
                    Join the List
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {status === "success" && (
              <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#C8FF2E]">
                <CheckCircle2 className="h-4 w-4" />
                {message}
              </p>
            )}
            {status === "error" && (
              <p className="mt-4 text-sm font-medium text-[#FF6B8A]">{message}</p>
            )}

            <p className="mt-4 text-xs text-white/45">
              Zero spam. Unsubscribe anytime in one click.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
