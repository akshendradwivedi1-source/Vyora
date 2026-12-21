import { NextRequest, NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { updateOrderStatusSchema } from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { reverseOrderRewards } from "@/lib/rewards/engine";
import { getDemoDb } from "@/lib/store/localDemoStore";

export async function PATCH(req: NextRequest) {
  const session = await checkServerSession();
  if (!session.isAdmin) {
    return NextResponse.json(
      { error: "Authorized owner admin access required." },
      { status: session.authenticated ? 403 : 401 }
    );
  }

  const body = await req.json();
  const parsed = updateOrderStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid status update." },
      { status: 400 }
    );
  }

  const { orderId, status } = parsed.data;

  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    order.status = status;
    order.updatedAt = new Date().toISOString();
    return NextResponse.json({ ok: true, order, mode: "demo" });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY required." },
      { status: 503 }
    );
  }

  const { data, error } = await admin
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", orderId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (status === "cancelled") {
    await reverseOrderRewards(orderId).catch(() => {});
  }

  return NextResponse.json({ ok: true, order: data, mode: "supabase" });
}
