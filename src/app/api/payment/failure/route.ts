import { NextRequest, NextResponse } from "next/server";
import { paymentFailureSchema } from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { releaseReservedCoupon } from "@/lib/rewards/engine";
import { getDemoDb } from "@/lib/store/localDemoStore";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = paymentFailureSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const { orderId, reason, description } = parsed.data;
    const nextOrderStatus = reason === "cancelled" ? "cancelled" : "payment_failed";
    const nextPayStatus = reason === "cancelled" ? "cancelled" : "failed";

    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient();
      if (admin) {
        await Promise.all([
          admin
            .from("orders")
            .update({
              status: nextOrderStatus,
              payment_status: nextPayStatus,
              updated_at: new Date().toISOString(),
            })
            .eq("id", orderId)
            .eq("payment_status", "pending"),
          admin
            .from("payments")
            .update({
              status: nextPayStatus,
              failure_reason: description || reason,
              updated_at: new Date().toISOString(),
            })
            .eq("order_id", orderId)
            .eq("status", "created"),
        ]);
        await releaseReservedCoupon(orderId).catch(() => {});
      }
      return NextResponse.json({ ok: true, status: nextOrderStatus });
    }

    const order = getDemoDb().orders.find((o) => o.id === orderId);
    if (order && order.paymentStatus === "pending") {
      order.status = nextOrderStatus;
      order.paymentStatus = nextPayStatus;
    }

    return NextResponse.json({ ok: true, status: nextOrderStatus });
  } catch {
    return NextResponse.json({ error: "Failed to record status." }, { status: 500 });
  }
}
