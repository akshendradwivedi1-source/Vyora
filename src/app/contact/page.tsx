"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ChevronDown, HelpCircle, Loader2, Mail, MapPin, Phone, Send } from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";
import { useToast } from "@/components/ui/Toast";
import { DancingTeddy } from "@/components/home/DancingTeddy";

const FAQS = [
  {
    q: "Does VYORA contain any added sugar?",
    a: "Zero! Every 330ml can has 0g added sugar and only 14–24 kcal, sweetened naturally with botanical fruit extracts.",
  },
  {
    q: "How much caffeine is in one can?",
    a: "Each flavour packs 140–160mg of clean plant caffeine from green tea & yerba mate, balanced with L-theanine for zero crash.",
  },
  {
    q: "How fast is shipping across India?",
    a: "Orders ship within 24–48 hours and include live tracking via Google Maps & Shiprocket.",
  },
  {
    q: "Can I stock VYORA at my café or studio?",
    a: "Yes! Use the contact form right here with the subject 'Wholesale Inquiry' and our Bandra team will reach out within 24 hours.",
  },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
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
    <div className="min-h-screen bg-[#FFF9EE] pt-32 pb-24 text-[#0F3526] funky-dots">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-block rounded-full border-2 border-[#0F3526] bg-[#1FE4D4] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] funky-shadow-sm -rotate-1">
              Say Hello 🌸
            </span>
            <h1 className="mt-4 font-display text-5xl font-extrabold tracking-tight text-[#0F3526]">
              Let’s talk flavour, stockists &amp; collabs.
            </h1>
            <p className="mt-5 text-sm sm:text-base font-medium leading-relaxed text-[#0F3526]/75">
              Need help with an order, want VYORA in your café, studio, or gym, or planning a pop-up? Drop us a note!
            </p>

            <div className="mt-8 space-y-4">
              {SITE_CONFIG.supportEmail && (
                <motion.a
                  whileHover={{ y: -3, scale: 1.01 }}
                  href={`mailto:${SITE_CONFIG.supportEmail}`}
                  className="flex items-center gap-3.5 rounded-2xl border-2 border-[#0F3526] bg-[#C8FF2E] p-4 funky-shadow-sm"
                >
                  <Mail className="h-5 w-5 shrink-0 text-[#0F3526]" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F3526]/65">General &amp; Orders</p>
                    <p className="truncate text-sm font-extrabold text-[#0F3526]">
                      {SITE_CONFIG.supportEmail}
                    </p>
                  </div>
                </motion.a>
              )}
              {SITE_CONFIG.phone && (
                <motion.a
                  whileHover={{ y: -3, scale: 1.01 }}
                  href={`tel:${SITE_CONFIG.phone}`}
                  className="flex items-center gap-3.5 rounded-2xl border-2 border-[#0F3526] bg-[#FFE436] p-4 funky-shadow-sm"
                >
                  <Phone className="h-5 w-5 shrink-0 text-[#0F3526]" />
                  <div>
                    <p className="text-xs font-bold text-[#0F3526]/65">Customer Support</p>
                    <p className="text-sm font-extrabold text-[#0F3526]">
                      {SITE_CONFIG.phone}
                    </p>
                  </div>
                </motion.a>
              )}
              <motion.div
                whileHover={{ y: -3, scale: 1.01 }}
                className="flex items-center gap-3.5 rounded-2xl border-2 border-[#0F3526] bg-[#FFB8D9] p-4 funky-shadow-sm"
              >
                <MapPin className="h-5 w-5 text-[#0F3526]" />
                <div>
                  <p className="text-xs font-bold text-[#0F3526]/70">HQ &amp; Tasting Studio</p>
                  <p className="text-sm font-extrabold text-[#0F3526]">{SITE_CONFIG.location}</p>
                </div>
              </motion.div>
            </div>

            <div className="mt-8 hidden lg:block">
              <DancingTeddy mood="wave" greeting="Write to us! 💌" />
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-[36px] border-[3px] border-[#0F3526] bg-white p-7 sm:p-10 space-y-5 funky-shadow-lg"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-heading font-extrabold uppercase tracking-wider text-[#0F3526]/70">
                    Your Name
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Aarav Mehta"
                    className="w-full rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-3 text-sm font-medium text-[#0F3526] placeholder:text-[#0F3526]/40 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-heading font-extrabold uppercase tracking-wider text-[#0F3526]/70">
                    Email
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@domain.com"
                    className="w-full rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-3 text-sm font-medium text-[#0F3526] placeholder:text-[#0F3526]/40 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-heading font-extrabold uppercase tracking-wider text-[#0F3526]/70">
                  Subject
                </label>
                <input
                  required
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Wholesale inquiry / Order support / Event"
                  className="w-full rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-3 text-sm font-medium text-[#0F3526] placeholder:text-[#0F3526]/40 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-heading font-extrabold uppercase tracking-wider text-[#0F3526]/70">
                  Message
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us what you have in mind..."
                  className="w-full rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-3 text-sm font-medium text-[#0F3526] placeholder:text-[#0F3526]/40 focus:bg-white focus:outline-none"
                />
              </div>

              {status === "error" && (
                <p className="text-sm font-bold text-rose-600">{error}</p>
              )}
              {status === "success" && (
                <p className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] px-4 py-1.5 text-sm font-bold text-[#0F3526]">
                  <CheckCircle2 className="h-4 w-4" /> Message received! We’ll reply shortly.
                </p>
              )}

              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.96 }}
                type="submit"
                disabled={status === "loading"}
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-8 py-4 font-heading text-sm font-extrabold text-[#C8FF2E] funky-shadow-sm transition hover:bg-[#FF6B1A] hover:text-[#FFF9EE] cursor-pointer disabled:opacity-60"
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
              </motion.button>
            </form>
          </div>
        </div>

        {/* Animated FAQ Accordion */}
        <div className="mt-20 rounded-[36px] border-[3px] border-[#0F3526] bg-[#FFE436] p-7 sm:p-10 funky-shadow-lg">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-6 w-6 text-[#0F3526]" />
            <h2 className="font-display text-3xl font-extrabold text-[#0F3526]">
              Quick FAQs
            </h2>
          </div>

          <div className="mt-6 space-y-3">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-heading text-sm sm:text-base font-extrabold text-[#0F3526] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-300 ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-[#0F3526]/15 px-5 py-4 text-sm font-medium leading-relaxed text-[#0F3526]/80">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
