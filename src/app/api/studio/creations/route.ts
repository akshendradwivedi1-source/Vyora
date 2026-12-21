import { NextRequest, NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { isSupabaseConfigured } from "@/lib/config";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ creations: [], mode: "local" });
  }

  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Please sign in to view your creations." }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ creations: [], mode: "local" });
  }

  const { data, error } = await supabase
    .from("user_creations")
    .select("*")
    .eq("user_id", session.userId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ creations: [], mode: "local", warning: error.message });
  }

  const creations = await Promise.all(
    (data ?? []).map(async (row) => {
      let imageUrl = String(row.image_url || "");
      if (admin && row.storage_path) {
        const { data: signed } = await admin.storage
          .from("studio-creations")
          .createSignedUrl(String(row.storage_path), 60 * 60 * 24);
        if (signed?.signedUrl) imageUrl = signed.signedUrl;
      }
      return {
        id: row.id,
        userId: row.user_id,
        creationName: row.creation_name,
        imageUrl,
        storagePath: row.storage_path,
        productId: row.product_id,
        productName: row.product_name,
        attachToProduct: Boolean(row.attach_to_product),
        designSettings: row.design_settings ?? {},
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    })
  );

  return NextResponse.json({ creations, mode: "supabase" });
}

export async function POST(req: NextRequest) {
  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Sign in required to save creations." }, { status: 401 });
  }

  const body = await req.json();
  const creationName = String(body.creationName || "").trim().slice(0, 120);
  if (!creationName) {
    return NextResponse.json({ error: "Creation name is required." }, { status: 400 });
  }

  const imageUrl = String(body.imageUrl || "");
  if (!imageUrl) {
    return NextResponse.json({ error: "Rendered creation image is required." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const { data, error } = await admin
    .from("user_creations")
    .insert({
      user_id: session.userId,
      creation_name: creationName,
      image_url: imageUrl,
      storage_path: body.storagePath || null,
      product_id: body.productId || null,
      product_name: body.productName || null,
      attach_to_product: Boolean(body.attachToProduct),
      design_settings: body.designSettings ?? {},
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message || "Could not save creation." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    creation: {
      id: data.id,
      userId: data.user_id,
      creationName: data.creation_name,
      imageUrl: data.image_url,
      storagePath: data.storage_path,
      productId: data.product_id,
      productName: data.product_name,
      attachToProduct: Boolean(data.attach_to_product),
      designSettings: data.design_settings ?? {},
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    },
  });
}

export async function PATCH(req: NextRequest) {
  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await req.json();
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "Creation ID required." }, { status: 400 });

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Database unavailable." }, { status: 503 });

  const { data: existing } = await admin
    .from("user_creations")
    .select("user_id")
    .eq("id", id)
    .maybeSingle();

  if (!existing || existing.user_id !== session.userId) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { data, error } = await admin
    .from("user_creations")
    .update({
      creation_name: body.creationName ? String(body.creationName).trim().slice(0, 120) : undefined,
      image_url: body.imageUrl || undefined,
      storage_path: body.storagePath !== undefined ? body.storagePath : undefined,
      product_id: body.productId !== undefined ? body.productId : undefined,
      product_name: body.productName !== undefined ? body.productName : undefined,
      attach_to_product:
        body.attachToProduct !== undefined ? Boolean(body.attachToProduct) : undefined,
      design_settings: body.designSettings !== undefined ? body.designSettings : undefined,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message || "Update failed." }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    creation: {
      id: data.id,
      userId: data.user_id,
      creationName: data.creation_name,
      imageUrl: data.image_url,
      storagePath: data.storage_path,
      productId: data.product_id,
      productName: data.product_name,
      attachToProduct: Boolean(data.attach_to_product),
      designSettings: data.design_settings ?? {},
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    },
  });
}

export async function DELETE(req: NextRequest) {
  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Creation ID required." }, { status: 400 });

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Database unavailable." }, { status: 503 });

  const { data: existing } = await admin
    .from("user_creations")
    .select("user_id, storage_path")
    .eq("id", id)
    .maybeSingle();

  if (!existing || existing.user_id !== session.userId) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  if (existing.storage_path) {
    await admin.storage
      .from("studio-creations")
      .remove([String(existing.storage_path)])
      .catch(() => {});
  }

  await admin.from("user_creations").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
