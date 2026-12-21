import { NextRequest, NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const session = await checkServerSession();
  if (!session.isAdmin) {
    return NextResponse.json(
      { error: "Authorized owner admin access required." },
      { status: session.authenticated ? 403 : 401 }
    );
  }

  const body = await req.json();
  const productId = String(body.productId || "");
  const delta = Math.trunc(Number(body.delta || 0));
  const reason = String(body.reason || "Manual stock adjustment").trim().slice(0, 200);

  if (!productId || !delta) {
    return NextResponse.json(
      { error: "Product ID and non-zero stock delta required." },
      { status: 400 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const { data: prod, error: fetchErr } = await admin
    .from("products")
    .select("id, name, stock")
    .eq("id", productId)
    .maybeSingle();

  if (fetchErr || !prod) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const nextStock = Math.max(0, Number(prod.stock || 0) + delta);
  const { error: updErr } = await admin
    .from("products")
    .update({ stock: nextStock, updated_at: new Date().toISOString() })
    .eq("id", productId);

  if (updErr) {
    return NextResponse.json({ error: updErr.message }, { status: 400 });
  }

  // Record movement & admin activity log (non-blocking if optional tables aren't migrated yet)
  await admin
    .from("inventory_movements")
    .insert({
      product_id: prod.id,
      product_name: prod.name,
      delta,
      stock_after: nextStock,
      reason,
      actor_email: session.email || "admin",
    });

  await admin
    .from("admin_activity_logs")
    .insert({
      actor_email: session.email || "admin",
      action: "stock_adjustment",
      entity_type: "product",
      entity_id: prod.id,
      details: { delta, stockAfter: nextStock, reason },
    });

  return NextResponse.json({ ok: true, productId: prod.id, stock: nextStock });
}
