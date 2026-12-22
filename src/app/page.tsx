import React from "react";
import { INITIAL_PRODUCTS } from "@/lib/products";
import { HeroSection } from "@/components/home/HeroSection";
import { ProductShowcase } from "@/components/home/ProductShowcase";
import { ShopByCategorySection } from "@/components/home/ShopByCategorySection";
import { BrandStorySection } from "@/components/home/BrandStorySection";
import { IngredientsSection } from "@/components/home/IngredientsSection";
import { LifestyleSection } from "@/components/home/LifestyleSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { NewsletterSection } from "@/components/home/NewsletterSection";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Product } from "@/types";

export const dynamic = "force-dynamic";

async function loadProducts(): Promise<Product[]> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return INITIAL_PRODUCTS;

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: true });

    if (error || !data || data.length === 0) {
      return INITIAL_PRODUCTS;
    }

    return data.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      shortName: row.short_name,
      tagline: row.tagline,
      description: row.description,
      flavorNotes: row.flavor_notes ?? [],
      category: row.category,
      volumeMl: row.volume_ml,
      caffeineMg: row.caffeine_mg,
      sugarGrams: row.sugar_grams,
      calories: row.calories,
      priceInr: row.price_inr,
      compareAtPriceInr: row.compare_at_price_inr ?? undefined,
      stock: row.stock,
      isFeatured: row.is_featured,
      isActive: row.is_active,
      rating: Number(row.rating ?? 4.9),
      reviewCount: row.review_count ?? 0,
      theme: row.theme,
      ingredients: row.ingredients ?? [],
      nutrition: row.nutrition ?? [],
      packs: row.packs ?? [],
      imageUrl: row.image_url ?? undefined,
    }));
  } catch {
    return INITIAL_PRODUCTS;
  }
}

export default async function HomePage() {
  const products = await loadProducts();

  return (
    <>
      <HeroSection products={products} />
      <ProductShowcase products={products} />
      <ShopByCategorySection products={products} />
      <BrandStorySection />
      <IngredientsSection />
      <LifestyleSection />
      <TestimonialsSection />
      <NewsletterSection />
    </>
  );
}
