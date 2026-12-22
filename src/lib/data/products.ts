import { getDemoDb } from "@/lib/store/localDemoStore";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/config";
import type { Product } from "@/types";

export function mapDbRowToProduct(row: Record<string, unknown>): Product {
  const themeObj = (row.theme ?? {}) as Product["theme"] & { shopCategories?: string[] };
  const categories = Array.isArray(row.categories)
    ? (row.categories as string[])
    : Array.isArray(themeObj?.shopCategories)
    ? themeObj.shopCategories
    : undefined;
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    shortName: String(row.short_name),
    tagline: String(row.tagline),
    description: String(row.description),
    flavorNotes: Array.isArray(row.flavor_notes) ? (row.flavor_notes as string[]) : [],
    category: String(row.category ?? "Citrus"),
    categories,
    volumeMl: Number(row.volume_ml ?? 330),
    caffeineMg: Number(row.caffeine_mg ?? 140),
    sugarGrams: Number(row.sugar_grams ?? 0),
    calories: Number(row.calories ?? 20),
    priceInr: Number(row.price_inr ?? 149),
    compareAtPriceInr: row.compare_at_price_inr ? Number(row.compare_at_price_inr) : undefined,
    stock: Number(row.stock ?? 0),
    isFeatured: Boolean(row.is_featured),
    isActive: Boolean(row.is_active),
    rating: Number(row.rating ?? 4.9),
    reviewCount: Number(row.review_count ?? 0),
    theme: row.theme as Product["theme"],
    ingredients: Array.isArray(row.ingredients) ? (row.ingredients as Product["ingredients"]) : [],
    nutrition: Array.isArray(row.nutrition) ? (row.nutrition as Product["nutrition"]) : [],
    packs: Array.isArray(row.packs) ? (row.packs as Product["packs"]) : [],
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    createdAt: row.created_at ? String(row.created_at) : undefined,
  };
}

export async function listProducts(includeInactive = false): Promise<Product[]> {
  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    return includeInactive ? db.products : db.products.filter((p) => p.isActive);
  }

  try {
    const client = includeInactive
      ? createSupabaseAdminClient() ?? (await createSupabaseServerClient())
      : await createSupabaseServerClient();

    if (!client) {
      return getDemoDb().products.filter((p) => includeInactive || p.isActive);
    }

    let query = client.from("products").select("*").order("created_at", { ascending: true });
    if (!includeInactive) {
      query = query.eq("is_active", true);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return getDemoDb().products.filter((p) => includeInactive || p.isActive);
    }

    return data.map((row) => mapDbRowToProduct(row as Record<string, unknown>));
  } catch {
    return getDemoDb().products.filter((p) => includeInactive || p.isActive);
  }
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const products = await listProducts(true);
  return products.find((p) => p.slug === slug) ?? null;
}
