import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/config";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { getDemoDb } from "@/lib/store/localDemoStore";
import { checkServerSession } from "@/lib/auth/serverAuth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  if (!isSupabaseConfigured()) {
    const found = getDemoDb().orders.find((o) => o.id === id);
    if (!found) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order: found, mode: "demo" });
  }

  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const client = session.isAdmin
    ? createSupabaseAdminClient()
    : await createSupabaseServerClient();

  if (!client) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const { data, error } = await client
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  // Ensure customers can NEVER inspect another customer's order
  if (!session.isAdmin && data.user_id !== session.userId) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  return NextResponse.json({
    order: {
      id: data.id,
      orderNumber: data.order_number,
      userId: data.user_id,
      customerEmail: data.customer_email,
      customerName: data.customer_name,
      status: data.status,
      paymentStatus: data.payment_status,
      paymentProvider: data.payment_provider,
      razorpayOrderId: data.razorpay_order_id,
      razorpayPaymentId: data.razorpay_payment_id,
      subtotalInr: data.subtotal_inr,
      shippingInr: data.shipping_inr,
      totalInr: data.total_inr,
      items: data.items,
      shippingAddress: data.shipping_address,
      notes: data.notes,
      createdAt: data.created_at,
    },
    mode: "supabase",
  });
}
