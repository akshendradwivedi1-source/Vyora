import { NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { isSupabaseConfigured } from "@/lib/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDemoDb } from "@/lib/store/localDemoStore";
import type { OrderRecord } from "@/types";

function mapOrder(row: Record<string, unknown>): OrderRecord {
  return {
    id: String(row.id),
    orderNumber: String(row.order_number),
    userId: row.user_id ? String(row.user_id) : null,
    customerEmail: String(row.customer_email),
    customerName: String(row.customer_name),
    status: row.status as OrderRecord["status"],
    paymentStatus: row.payment_status as OrderRecord["paymentStatus"],
    paymentProvider: row.payment_provider as OrderRecord["paymentProvider"],
    razorpayOrderId: row.razorpay_order_id ? String(row.razorpay_order_id) : null,
    razorpayPaymentId: row.razorpay_payment_id ? String(row.razorpay_payment_id) : null,
    subtotalInr: Number(row.subtotal_inr ?? 0),
    shippingInr: Number(row.shipping_inr ?? 0),
    totalInr: Number(row.total_inr ?? 0),
    items: Array.isArray(row.items) ? (row.items as OrderRecord["items"]) : [],
    shippingAddress: row.shipping_address as OrderRecord["shippingAddress"],
    notes: row.notes ? String(row.notes) : undefined,
    createdAt: String(row.created_at),
  };
}

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ orders: getDemoDb().orders, mode: "demo" });
  }

  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!session.emailVerified) {
    return NextResponse.json(
      { error: "Please verify your email address before accessing order history." },
      { status: 403 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ orders: [], mode: "supabase" });
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", session.userId)
    .order("created_at", { ascending: false });

  if (error) {
    const isMissingTable =
      error.code === "PGRST205" ||
      error.message.toLowerCase().includes("schema cache");
    if (isMissingTable) {
      return NextResponse.json(
        {
          error:
            "Database table 'public.orders' has not been created yet. Run supabase/schema.sql in Supabase Dashboard → SQL Editor.",
          schemaMissing: true,
          orders: [],
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    orders: (data ?? []).map((r) => mapOrder(r as Record<string, unknown>)),
    mode: "supabase",
  });
}
