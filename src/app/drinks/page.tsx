"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Search, ShoppingBag, Sparkles, Star } from "lucide-react";
import { INITIAL_PRODUCTS } from "@/lib/products";
import { CanFallback2D } from "@/components/3d/CanFallback2D";
import { FlavorFruitIllustration } from "@/components/home/FunkyGraphics";
import { DancingTeddy } from "@/components/home/DancingTeddy";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/pricing";
import type { Product } from "@/types";

function getCardTone(slug: string) {
  const s = slug.toLowerCase();
  if (s.includes("berry")) return { bg: "#FFE0EE", arch: "#FF2E88" };
  if (s.includes("tropical")) return { bg: "#FFE8D6", arch: "#FF6B1A" };
  if (s.includes("original")) return { bg: "#D8FAF7", arch: "#1FE4D4" };
  return { bg: "#F2FFCC", arch: "#C8FF2E" };
}

export default function DrinksCataloguePage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"featured" | "price-asc" | "price-desc" | "caffeine">("featured");

  const { addItem } = useCart();
  const { pushToast } = useToast();

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      })
      .catch(() => {});
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => (category === "All" ? true : p.category === category))
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.flavorNotes.some((n) => n.toLowerCase().includes(q))
      )
      .sort((a, b) => {
        if (sort === "price-asc") return a.priceInr - b.priceInr;
        if (sort === "price-desc") return b.priceInr - a.priceInr;
        if (sort === "caffeine") return b.caffeineMg - a.caffeineMg;
        return Number(b.isFeatured) - Number(a.isFeatured);
      });
  }, [products, category, query, sort]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FFF9EE] pt-32 pb-24 text-[#0F3526] funky-dots">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] funky-shadow-sm -rotate-1">
              <Sparkles className="h-3.5 w-3.5" /> The Collection
            </span>
            <h1 className="mt-4 font-display text-5xl sm:text-6xl font-extrabold tracking-tight text-[#0F3526]">
              Our Drinks
            </h1>
            <p className="mt-3 text-base font-medium text-[#0F3526]/75">
              Chilled sparkling botanical energy crafted in 330ml recyclable aluminum cans. Pick single cans, 4-can starters, or 12-can cases.
            </p>
          </div>
          <div className="hidden md:block">
            <DancingTeddy mood="groove" greeting="Pick a flavour! 🍊" />
          </div>
        </div>

        {/* Animated Filters Toolbar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-10 flex flex-col gap-4 rounded-[28px] border-[3px] border-[#0F3526] bg-white p-4 funky-shadow lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <motion.button
                key={cat}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => setCategory(cat)}
                className={`rounded-full border-2 border-[#0F3526] px-4 py-2 text-xs font-heading font-extrabold transition cursor-pointer ${
                  category === cat
                    ? "bg-[#0F3526] text-[#FFE436]"
                    : "bg-[#FAF1DE] text-[#0F3526] hover:bg-[#C8FF2E]"
                }`}
              >
                {cat}
              </motion.button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0F3526]/50" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search flavours or notes..."
                className="w-full rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] pl-10 pr-4 py-2 text-sm font-medium text-[#0F3526] placeholder:text-[#0F3526]/45 focus:outline-none sm:w-60"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              aria-label="Sort products"
              className="rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-2 text-sm font-heading font-bold text-[#0F3526] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="caffeine">Highest Caffeine</option>
            </select>
          </div>
        </motion.div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="mt-16 rounded-[32px] border-[3px] border-[#0F3526] bg-white p-14 text-center funky-shadow">
            <p className="font-display text-2xl font-extrabold text-[#0F3526]">
              No drinks matched your search
            </p>
            <button
              onClick={() => {
                setCategory("All");
                setQuery("");
              }}
              className="mt-5 rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] px-6 py-2.5 text-sm font-heading font-extrabold text-[#0F3526] funky-shadow-sm cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((product, idx) => {
              const tone = getCardTone(product.slug);
              return (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  whileHover={{ y: -8, rotate: idx % 2 === 0 ? -1.5 : 1.5 }}
                  className="group relative flex flex-col overflow-hidden rounded-[32px] border-[3px] border-[#0F3526] p-5 funky-shadow"
                  style={{ backgroundColor: tone.bg }}
                >
                  <div className="pointer-events-none absolute -right-3 -top-3 z-20 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                    <FlavorFruitIllustration
                      slug={product.slug}
                      className="w-16 h-16 drop-shadow-[2px_3px_0px_#0F3526]"
                    />
                  </div>

                  <div className="flex items-center justify-between pr-12">
                    <span className="rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-3 py-0.5 text-[10px] font-heading font-extrabold uppercase tracking-[0.14em] text-[#0F3526]">
                      {product.caffeineMg}mg
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#0F3526] bg-white px-2 py-0.5 text-xs font-bold text-[#0F3526]">
                      <Star className="h-3 w-3 fill-[#FF6B1A] text-[#FF6B1A]" />
                      {product.rating.toFixed(1)}
                    </span>
                  </div>

                  <Link
                    href={`/drinks/${product.slug}`}
                    className="my-4 flex h-48 w-full items-center justify-center rounded-[24px] border-2 border-[#0F3526] overflow-hidden"
                    style={{ backgroundColor: tone.arch }}
                  >
                    <div className="transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
                      <CanFallback2D product={product} size="sm" />
                    </div>
                  </Link>

                  <div className="mt-auto">
                    <Link
                      href={`/drinks/${product.slug}`}
                      className="flex items-center justify-between gap-2"
                    >
                      <h2 className="font-display text-2xl font-extrabold text-[#0F3526] group-hover:text-[#FF6B1A] transition-colors">
                        {product.shortName}
                      </h2>
                      <ArrowUpRight className="h-4 w-4 text-[#0F3526]" />
                    </Link>
                    <p className="mt-1.5 line-clamp-2 text-xs font-medium leading-relaxed text-[#0F3526]/75">
                      {product.tagline}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {product.flavorNotes.slice(0, 2).map((note) => (
                        <span
                          key={note}
                          className="rounded-full border border-[#0F3526]/25 bg-white/80 px-2.5 py-0.5 text-[10px] font-bold text-[#0F3526]"
                        >
                          {note}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t-2 border-[#0F3526]/15 pt-4">
                      <div>
                        <p className="font-display text-xl font-extrabold text-[#0F3526]">
                          {formatInr(product.priceInr)}
                        </p>
                        <p className="text-[10px] font-bold text-[#0F3526]/55">
                          12-pack from {formatInr(product.packs[2]?.priceInr ?? product.priceInr * 10)}
                        </p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        onClick={() => {
                          const added = addItem(product, product.packs[0], 1);
                          if (added) {
                            pushToast(`${product.name} added to cart.`);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-4 py-2 text-xs font-heading font-extrabold text-[#FFE436] transition hover:bg-[#FF6B1A] hover:text-[#FFF9EE] cursor-pointer"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        Add
                      </motion.button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
