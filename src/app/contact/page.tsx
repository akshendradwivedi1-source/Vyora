"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Mail, MapPin, Phone, Send } from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";
import { useToast } from "@/components/ui/Toast";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const { pushToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setError(data.error || "Please check your details and try again.");
        return;
      }
      setStatus("success");
      setForm({ name: "", email: "", subject: "", message: "" });
      pushToast("Message sent! Our team will reply shortly.");
    } catch {
      setStatus("error");
      setError("Network error. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="text-xs font-heading font-bold uppercase tracking-[0.24em] text-[#C8FF2E]">
              Say Hello
            </span>
            <h1 className="mt-3 font-display text-5xl font-extrabold tracking-tight text-white">
              Let’s talk flavour, stockists & collabs.
            </h1>
            <p className="mt-5 text-sm sm:text-base leading-relaxed text-white/65">
              Need help with an order, want VYORA in your café, studio, or gym, or planning a creator pop-up? Drop us a note and our Mumbai team responds within 24 hours.
            </p>

            <div className="mt-8 space-y-4">
              {SITE_CONFIG.supportEmail && (
                <a
                  href={`mailto:${SITE_CONFIG.supportEmail}`}
                  className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-[#0D0E15] p-4 transition hover:border-[#C8FF2E]/50"
                >
                  <Mail className="h-5 w-5 shrink-0 text-[#C8FF2E]" />
                  <div className="min-w-0">
                    <p className="text-xs text-white/45">General &amp; Orders</p>
                    <p className="truncate text-sm font-semibold text-white hover:text-[#C8FF2E]">
                      {SITE_CONFIG.supportEmail}
                    </p>
                  </div>
                </a>
              )}
              {SITE_CONFIG.phone && (
                <a
                  href={`tel:${SITE_CONFIG.phone}`}
                  className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-[#0D0E15] p-4 transition hover:border-[#00E5FF]/50"
                >
                  <Phone className="h-5 w-5 shrink-0 text-[#00E5FF]" />
                  <div>
                    <p className="text-xs text-white/45">Customer Support</p>
                    <p className="text-sm font-semibold text-white hover:text-[#00E5FF]">
                      {SITE_CONFIG.phone}
                    </p>
                  </div>
                </a>
              )}
              <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-[#0D0E15] p-4">
                <MapPin className="h-5 w-5 text-[#FF2E88]" />
                <div>
                  <p className="text-xs text-white/45">HQ & Tasting Studio</p>
                  <p className="text-sm font-semibold text-white">{SITE_CONFIG.location}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-[32px] border border-white/10 bg-[#0D0E15] p-7 sm:p-10 space-y-5"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/60">
                    Your Name
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Aarav Mehta"
                    className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/60">
                    Email
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@domain.com"
                    className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/60">
                  Subject
                </label>
                <input
                  required
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Wholesale inquiry / Order support / Event"
                  className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/60">
                  Message
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us what you have in mind..."
                  className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none resize-none"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
                  {error}
                </p>
              )}
              {status === "success" && (
                <p className="inline-flex items-center gap-2 rounded-xl border border-[#C8FF2E]/30 bg-[#C8FF2E]/10 px-4 py-2.5 text-sm text-[#C8FF2E]">
                  <CheckCircle2 className="h-4 w-4" />
                  Thanks for reaching out! We received your message.
                </p>
              )}

              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] py-4 font-heading text-sm font-extrabold text-[#070A05] transition hover:bg-white cursor-pointer disabled:opacity-60"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" /> Send Message
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
