"use client";

import React from "react";
import { motion } from "framer-motion";
import { Info, Star } from "lucide-react";
import { WaveDivider } from "./FunkyGraphics";

const SAMPLE_REVIEWS = [
  {
    name: "Ananya R.",
    city: "Mumbai",
    role: "Product Designer",
    flavor: "Citrus Blast",
    badgeBg: "#C8FF2E",
    quote:
      "Replaced my 3 PM iced americano completely. The yuzu hit feels genuinely gourmet and there is zero shaky energy dip.",
  },
  {
    name: "Rohan S.",
    city: "Bengaluru",
    role: "Indie Founder",
    flavor: "Original Energy",
    badgeBg: "#1FE4D4",
    quote:
      "Super crisp, dry finish—almost like a sparkling tonic with white peach. Keeps me locked in during marathon product sprints.",
  },
  {
    name: "Meera K.",
    city: "New Delhi",
    role: "Run Club Host",
    flavor: "Berry Rush",
    badgeBg: "#FF2E88",
    badgeLight: true,
    quote:
      "Chilled Berry Rush post-tempo run is unmatched. Bold tart berry flavour without that fake syrupy energy drink aftertaste.",
  },
  {
    name: "Kabir D.",
    city: "Pune",
    role: "Music Producer",
    flavor: "Tropical Storm",
    badgeBg: "#FF6B1A",
    badgeLight: true,
    quote:
      "Alphonso mango with that tiny ginger kick on the finish—kept a 12-can case in the studio fridge and it vanished in four days.",
  },
];

export function TestimonialsSection() {
  return (
    <section className="relative overflow-hidden bg-[#1FE4D4] text-[#0F3526] funky-dots">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-block rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] text-[#0F3526] funky-shadow-sm -rotate-1">
              Early Tasters
            </span>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0F3526]">
              First sips, loud reactions.
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-1.5 text-xs font-bold text-[#0F3526] funky-shadow-sm">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#FF6B1A]" />
            <span>Sample preview reviews</span>
          </div>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_REVIEWS.map((review, idx) => (
            <motion.blockquote
              key={review.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.07 }}
              whileHover={{ y: -6, rotate: idx % 2 === 0 ? -1.5 : 1.5 }}
              className="flex flex-col justify-between rounded-[28px] border-[3px] border-[#0F3526] bg-[#FFF9EE] p-6 funky-shadow"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-0.5" aria-label="5 out of 5 stars">
                    {[...Array(5)].map((_, s) => (
                      <Star
                        key={s}
                        className="h-4 w-4 fill-[#FF6B1A] text-[#0F3526]"
                      />
                    ))}
                  </div>
                  <span
                    className={`rounded-full border border-[#0F3526] px-2.5 py-0.5 text-[10px] font-heading font-extrabold uppercase tracking-wider ${
                      review.badgeLight ? "text-[#FFF9EE]" : "text-[#0F3526]"
                    }`}
                    style={{ backgroundColor: review.badgeBg }}
                  >
                    {review.flavor}
                  </span>
                </div>
                <p className="mt-4 text-sm font-medium leading-relaxed text-[#0F3526]/85">
                  “{review.quote}”
                </p>
              </div>
              <footer className="mt-6 border-t-2 border-[#0F3526]/15 pt-4">
                <p className="font-heading text-sm font-extrabold text-[#0F3526]">
                  {review.name}
                </p>
                <p className="text-xs font-semibold text-[#0F3526]/55">
                  {review.role} · {review.city}
                </p>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
      <WaveDivider fill="#FFF9EE" bg="#1FE4D4" />
    </section>
  );
}
