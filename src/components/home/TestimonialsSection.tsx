"use client";

import React from "react";
import { motion } from "framer-motion";
import { Info, Star } from "lucide-react";

const SAMPLE_REVIEWS = [
  {
    name: "Ananya R.",
    city: "Mumbai",
    role: "Product Designer",
    flavor: "Citrus Blast",
    accent: "#C8FF2E",
    quote:
      "Replaced my 3 PM iced americano completely. The yuzu hit feels genuinely gourmet and there is zero shaky energy dip.",
  },
  {
    name: "Rohan S.",
    city: "Bengaluru",
    role: "Indie Founder",
    flavor: "Original Energy",
    accent: "#00E5FF",
    quote:
      "Super crisp, dry finish—almost like a sparkling tonic with white peach. Keeps me locked in during marathon product sprints.",
  },
  {
    name: "Meera K.",
    city: "New Delhi",
    role: "Run Club Host",
    flavor: "Berry Rush",
    accent: "#FF2E88",
    quote:
      "Chilled Berry Rush post-tempo run is unmatched. Bold tart berry flavour without that fake syrupy energy drink aftertaste.",
  },
  {
    name: "Kabir D.",
    city: "Pune",
    role: "Music Producer",
    flavor: "Tropical Storm",
    accent: "#FF841F",
    quote:
      "Alphonso mango with that tiny ginger kick on the finish—kept a 12-can case in the studio fridge and it vanished in four days.",
  },
];

export function TestimonialsSection() {
  return (
    <section className="relative overflow-hidden bg-[#0A0B11] py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-heading font-bold uppercase tracking-[0.24em] text-[#FF841F]">
              Early Tasters
            </span>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
              First sips, loud reactions.
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-xs font-medium text-amber-200">
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>Sample preview reviews (placeholder until live verified reviews)</span>
          </div>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_REVIEWS.map((review, idx) => (
            <motion.blockquote
              key={review.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="flex flex-col justify-between rounded-[26px] border border-white/10 bg-[#0F1017] p-6"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5" aria-label="5 out of 5 stars">
                    {[...Array(5)].map((_, s) => (
                      <Star
                        key={s}
                        className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-heading font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: `${review.accent}1A`,
                      color: review.accent,
                    }}
                  >
                    {review.flavor}
                  </span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-white/80">
                  “{review.quote}”
                </p>
              </div>
              <footer className="mt-6 border-t border-white/10 pt-4">
                <p className="font-heading text-sm font-bold text-white">
                  {review.name}
                </p>
                <p className="text-xs text-white/50">
                  {review.role} · {review.city}
                </p>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
