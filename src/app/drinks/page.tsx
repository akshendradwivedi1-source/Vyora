"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Search, ShoppingBag, Star } from "lucide-react";
import { INITIAL_PRODUCTS } from "@/lib/products";
import { CanFallback2D } from "@/components/3d/CanFallback2D";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/pricing";
import type { Product } from "@/types";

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
      .catch(() => {
        // Fallback to seed catalog cleanly
      });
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
    <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="text-xs font-heading font-bold uppercase tracking-[0.24em] text-[#C8FF2E]">
            The Collection
          </span>
          <h1 className="mt-3 font-display text-5xl sm:text-6xl font-extrabold tracking-tight text-white">
            Our Drinks
          </h1>
          <p className="mt-4 text-base text-white/65">
            Chilled sparkling botanical energy crafted in 330ml recyclable aluminum cans. Pick single cans, 4-can starters, or 12-can studio cases.
          </p>
        </div>

        {/* Filters toolbar */}
        <div className="mt-10 flex flex-col gap-4 rounded-3xl border border-white/10 bg-[#0D0E15] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-heading font-bold transition cursor-pointer ${
                  category === cat
                    ? "bg-[#C8FF2E] text-[#070A05]"
                    : "bg-white/5 text-white/75 hover:bg-white/15 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search flavours or notes..."
                className="w-full rounded-full border border-white/15 bg-black/40 pl-10 pr-4 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#C8FF2E] focus:outline-none sm:w-60"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              aria-label="Sort products"
              className="rounded-full border border-white/15 bg-black/40 px-4 py-2 text-sm text-white focus:border-[#C8FF2E] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="caffeine">Highest Caffeine</option>
            </select>
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="mt-16 rounded-3xl border border-white/10 bg-[#0D0E15] p-14 text-center">
            <p className="font-heading text-xl font-bold text-white">No drinks matched your search</p>
            <button
              onClick={() => {
                setCategory("All");
                setQuery("");
              }}
              className="mt-5 rounded-full bg-[#C8FF2E] px-6 py-2.5 text-sm font-heading font-bold text-[#070A05] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((product, idx) => (
              <motion.article
                key={product.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="group relative flex flex-col overflow-hidden rounded-[28px] border border-white/10 p-5 transition-all hover:border-white/35"
                style={{
                  background: `linear-gradient(165deg, ${product.theme.surface} 0%, #090A0F 100%)`,
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-full px-3 py-1 text-[10px] font-heading font-bold uppercase tracking-[0.18em]"
                    style={{
                      backgroundColor: `${product.theme.primary}22`,
                      color: product.theme.primary,
                    }}
                  >
                    {product.caffeineMg}mg Caffeine
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-white/80">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {product.rating.toFixed(1)}
                  </span>
                </div>

                <Link
                  href={`/drinks/${product.slug}`}
                  className="my-5 flex h-44 w-full items-center justify-center transition-transform duration-500 group-hover:scale-105"
                >
                  <CanFallback2D product={product} size="sm" />
                </Link>

                <div className="mt-auto">
                  <Link
                    href={`/drinks/${product.slug}`}
                    className="flex items-center justify-between gap-2"
                  >
                    <h2 className="font-heading text-xl font-bold text-white group-hover:text-[#C8FF2E]">
                      {product.shortName}
                    </h2>
                    <ArrowUpRight className="h-4 w-4 text-white/40 group-hover:text-[#C8FF2E]" />
                  </Link>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/60">
                    {product.tagline}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {product.flavorNotes.slice(0, 2).map((note) => (
                      <span
                        key={note}
                        className="rounded-full bg-white/5 px-2.5 py-0.5 text-[10px] text-white/70"
                      >
                        {note}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <div>
                      <p className="font-heading text-lg font-extrabold text-white">
                        {formatInr(product.priceInr)}
                      </p>
                      <p className="text-[10px] text-white/45">
                        Case of 12 from {formatInr(product.packs[2]?.priceInr ?? product.priceInr * 10)}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const added = addItem(product, product.packs[0], 1);
                        if (added) {
                          pushToast(`${product.name} added to cart.`);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-heading font-bold transition hover:scale-105 cursor-pointer"
                      style={{
                        backgroundColor: product.theme.primary,
                        color: product.theme.textOnPrimary,
                      }}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
