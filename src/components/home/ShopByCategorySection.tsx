"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { countProductsInCategory, SHOPPING_CATEGORIES } from "@/lib/categories";
import { WaveDivider } from "./FunkyGraphics";
import type { Product } from "@/types";

export function ShopByCategorySection({ products }: { products: Product[] }) {
  return (
    <section className="relative overflow-hidden bg-[#FAF1DE] text-[#0F3526]">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] funky-shadow-sm -rotate-1">
              <Sparkles className="h-3.5 w-3.5 text-[#FF6B1A]" /> Shop by Benefit &amp; Diet
            </span>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0F3526]">
              Find your exact match.
            </h2>
          </div>
          <Link
            href="/drinks"
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-5 py-2.5 font-heading text-xs font-extrabold text-[#C8FF2E] funky-shadow-sm hover:bg-[#FF6B1A] hover:text-[#FFF9EE] transition"
          >
            Explore All Categories <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-3.5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-7">
          {SHOPPING_CATEGORIES.map((cat, idx) => {
            const count = countProductsInCategory(products, cat.slug);
            return (
              <motion.div
                key={cat.slug}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ delay: idx * 0.025 }}
                whileHover={{ y: -5, rotate: idx % 2 === 0 ? -1.5 : 1.5 }}
              >
                <Link
                  href={`/drinks?category=${cat.slug}`}
                  className="flex h-full flex-col justify-between rounded-2xl border-2 border-[#0F3526] p-4 funky-shadow-sm transition hover:funky-shadow"
                  style={{ backgroundColor: cat.bg }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xl">{cat.emoji}</span>
                    <span className="rounded-full border border-[#0F3526] bg-[#FFF9EE] px-2 py-0.5 text-[10px] font-heading font-extrabold">
                      {count}
                    </span>
                  </div>
                  <div className="mt-3">
                    <h3 className="font-display text-sm font-extrabold leading-tight text-[#0F3526]">
                      {cat.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[10px] font-medium text-[#0F3526]/75">
                      {cat.shortDesc}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
      <WaveDivider fill="#0F3526" bg="#FAF1DE" />
    </section>
  );
}
