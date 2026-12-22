import { NextRequest, NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { isSupabaseConfigured } from "@/lib/config";
import { getDemoDb } from "@/lib/store/localDemoStore";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { mapDbRowToProduct } from "@/lib/data/products";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await checkServerSession();
    if (!session.isAdmin) {
      return NextResponse.json(
        { error: "Authorized owner admin access required." },
        { status: session.authenticated ? 403 : 401 }
      );
    }

    const { id } = await context.params;
    const body = await req.json();

    const priceInr = body.priceInr !== undefined ? Number(body.priceInr) : undefined;
    const stock = body.stock !== undefined ? Number(body.stock) : undefined;
    const isActive = body.isActive !== undefined ? Boolean(body.isActive) : undefined;
    const name = body.name !== undefined ? String(body.name).trim() : undefined;
    const tagline = body.tagline !== undefined ? String(body.tagline).trim() : undefined;
    const description = body.description !== undefined ? String(body.description).trim() : undefined;
    const category = body.category !== undefined ? String(body.category).trim() : undefined;
    const categories = Array.isArray(body.categories)
      ? (body.categories as unknown[]).map((c) => String(c).trim()).filter(Boolean)
      : undefined;
    const imageUrl = body.imageUrl !== undefined ? String(body.imageUrl).trim() : undefined;

    if (priceInr !== undefined && (!Number.isFinite(priceInr) || priceInr <= 0)) {
      return NextResponse.json({ error: "Price must be positive." }, { status: 400 });
    }
    if (stock !== undefined && (!Number.isInteger(stock) || stock < 0)) {
      return NextResponse.json({ error: "Stock must be a non-negative integer." }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      const db = getDemoDb();
      const idx = db.products.findIndex((p) => p.id === id);
      if (idx === -1) {
        return NextResponse.json({ error: "Product not found." }, { status: 404 });
      }
      const existing = db.products[idx];
      const nextPrice = priceInr ?? existing.priceInr;
      const updated = {
        ...existing,
        ...(name ? { name } : {}),
        ...(tagline ? { tagline } : {}),
        ...(description ? { description } : {}),
        ...(category ? { category } : {}),
        ...(categories !== undefined ? { categories } : {}),
        ...(imageUrl !== undefined ? { imageUrl } : {}),
        ...(stock !== undefined ? { stock } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
        priceInr: nextPrice,
        packs: existing.packs.map((pk) =>
          pk.id === "single" ? { ...pk, priceInr: nextPrice } : pk
        ),
      };
      db.products[idx] = updated;
      return NextResponse.json({ product: updated, mode: "demo" });
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "SUPABASE_SERVICE_ROLE_KEY is required for admin writes." },
        { status: 503 }
      );
    }

    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (name) patch.name = name;
    if (tagline) patch.tagline = tagline;
    if (description) patch.description = description;
    if (category) patch.category = category;
    if (imageUrl !== undefined) patch.image_url = imageUrl;
    if (priceInr !== undefined) patch.price_inr = priceInr;
    if (stock !== undefined) patch.stock = stock;
    if (isActive !== undefined) patch.is_active = isActive;

    if (categories !== undefined) {
      const { data: currentRow } = await admin
        .from("products")
        .select("theme")
        .eq("id", id)
        .maybeSingle();
      const existingTheme = (currentRow?.theme as Record<string, unknown> | null) ?? {};
      patch.theme = { ...existingTheme, shopCategories: categories };
    }

    const { data, error } = await admin
      .from("products")
      .update(patch)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      product: mapDbRowToProduct(data as Record<string, unknown>),
      mode: "supabase",
    });
  } catch {
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await checkServerSession();
    if (!session.isAdmin) {
      return NextResponse.json(
        { error: "Authorized owner admin access required." },
        { status: session.authenticated ? 403 : 401 }
      );
    }

    const { id } = await context.params;

    if (!isSupabaseConfigured()) {
      const db = getDemoDb();
      const before = db.products.length;
      db.products = db.products.filter((p) => p.id !== id);
      if (db.products.length === before) {
        return NextResponse.json({ error: "Product not found." }, { status: 404 });
      }
      return NextResponse.json({ ok: true, mode: "demo" });
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "SUPABASE_SERVICE_ROLE_KEY is required for admin writes." },
        { status: 503 }
      );
    }

    const { error } = await admin.from("products").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true, mode: "supabase" });
  } catch {
    return NextResponse.json({ error: "Failed to delete product." }, { status: 500 });
  }
}
