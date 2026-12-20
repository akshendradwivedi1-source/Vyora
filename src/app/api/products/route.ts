import { NextRequest, NextResponse } from "next/server";
import { listProducts, mapDbRowToProduct } from "@/lib/data/products";
import { productInputSchema } from "@/lib/validation";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { getDemoDb } from "@/lib/store/localDemoStore";
import { isSupabaseConfigured } from "@/lib/config";
import type { Product } from "@/types";

export async function GET(req: NextRequest) {
  const includeInactive = req.nextUrl.searchParams.get("all") === "true";
  if (includeInactive) {
    const session = await checkServerSession();
    if (!session.isAdmin) {
      return NextResponse.json(
        { error: "Authorized owner admin access required." },
        { status: session.authenticated ? 403 : 401 }
      );
    }
  }

  const products = await listProducts(includeInactive);
  return NextResponse.json({
    products,
    mode: isSupabaseConfigured() ? "supabase" : "demo",
  });
}

export async function POST(req: NextRequest) {
  try {
    const session = await checkServerSession();
    if (!session.isAdmin) {
      return NextResponse.json(
        { error: "Authorized owner admin access required." },
        { status: session.authenticated ? 403 : 401 }
      );
    }

    const body = await req.json();
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product payload." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const id = `vyora-${data.slug}-${Date.now().toString(36)}`;
    const packs: Product["packs"] = [
      { id: "single", label: "Single Can", quantity: 1, priceInr: data.priceInr },
      {
        id: "pack-4",
        label: "4-Can Starter",
        quantity: 4,
        priceInr: Math.round(data.priceInr * 4 * 0.92),
        savingsLabel: `Save ₹${Math.round(data.priceInr * 4 * 0.08)}`,
      },
      {
        id: "pack-12",
        label: "12-Can Case",
        quantity: 12,
        priceInr: Math.round(data.priceInr * 12 * 0.84),
        savingsLabel: `Save ₹${Math.round(data.priceInr * 12 * 0.16)}`,
      },
    ];

    const theme: Product["theme"] = {
      primary: data.primaryColor,
      secondary: data.secondaryColor,
      accent: data.primaryColor,
      surface: data.surfaceColor,
      surfaceDeep: "#06060A",
      textOnPrimary: "#070A05",
      glow: `${data.primaryColor}66`,
      badgeText: data.category.toUpperCase(),
      canBodyTop: data.primaryColor,
      canBodyBottom: data.secondaryColor,
      canStripe: data.surfaceColor,
    };

    const newProduct: Product = {
      id,
      slug: data.slug,
      name: data.name,
      shortName: data.shortName,
      tagline: data.tagline,
      description: data.description,
      flavorNotes: data.flavorNotes,
      category: data.category,
      volumeMl: data.volumeMl,
      caffeineMg: data.caffeineMg,
      sugarGrams: data.sugarGrams,
      calories: data.calories,
      priceInr: data.priceInr,
      stock: data.stock,
      isFeatured: data.isFeatured,
      isActive: data.isActive,
      rating: 4.9,
      reviewCount: 0,
      theme,
      ingredients: [
        {
          name: "Botanical Caffeine",
          benefit: `${data.caffeineMg}mg clean steady energy.`,
          origin: "Natural Plant Extract",
          accent: data.primaryColor,
        },
      ],
      nutrition: [
        { label: "Energy", value: String(data.calories), unit: "kcal" },
        { label: "Natural Caffeine", value: String(data.caffeineMg), unit: "mg" },
        { label: "Added Sugar", value: String(data.sugarGrams), unit: "g" },
      ],
      packs,
      createdAt: new Date().toISOString(),
    };

    if (!isSupabaseConfigured()) {
      const db = getDemoDb();
      if (db.products.some((p) => p.slug === data.slug)) {
        return NextResponse.json(
          { error: "A product with this slug already exists." },
          { status: 409 }
        );
      }
      db.products.push(newProduct);
      return NextResponse.json({ product: newProduct, mode: "demo" }, { status: 201 });
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "SUPABASE_SERVICE_ROLE_KEY is required for admin writes." },
        { status: 503 }
      );
    }

    const { data: inserted, error } = await admin
      .from("products")
      .insert({
        id: newProduct.id,
        slug: newProduct.slug,
        name: newProduct.name,
        short_name: newProduct.shortName,
        tagline: newProduct.tagline,
        description: newProduct.description,
        flavor_notes: newProduct.flavorNotes,
        category: newProduct.category,
        volume_ml: newProduct.volumeMl,
        caffeine_mg: newProduct.caffeineMg,
        sugar_grams: newProduct.sugarGrams,
        calories: newProduct.calories,
        price_inr: newProduct.priceInr,
        stock: newProduct.stock,
        is_featured: newProduct.isFeatured,
        is_active: newProduct.isActive,
        theme: newProduct.theme,
        ingredients: newProduct.ingredients,
        nutrition: newProduct.nutrition,
        packs: newProduct.packs,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { product: mapDbRowToProduct(inserted as Record<string, unknown>), mode: "supabase" },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}
