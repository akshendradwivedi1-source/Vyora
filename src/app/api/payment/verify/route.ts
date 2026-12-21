import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { verifyPaymentSchema } from "@/lib/validation";
import { isRazorpayServerConfigured, isSupabaseConfigured } from "@/lib/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { awardOrderPaidRewards } from "@/lib/rewards/engine";
import { getDemoDb } from "@/lib/store/localDemoStore";

export async function POST(req: NextRequest) {
  try {
    if (!isRazorpayServerConfigured()) {
      return NextResponse.json(
        { error: "Razorpay credentials are not configured on the server." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const parsed = verifyPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid verification payload." },
        { status: 400 }
      );
    }

    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = parsed.data;
    const secret = process.env.RAZORPAY_KEY_SECRET!;

    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    const sigBuffer = Buffer.from(razorpaySignature, "utf8");
    const expectedBuffer = Buffer.from(expected, "utf8");
    const isValid =
      sigBuffer.length === expectedBuffer.length &&
      crypto.timingSafeEqual(sigBuffer, expectedBuffer);

    if (!isValid) {
      if (isSupabaseConfigured()) {
        const admin = createSupabaseAdminClient();
        await Promise.all([
          admin
            ?.from("orders")
            .update({
              status: "payment_failed",
              payment_status: "failed",
              updated_at: new Date().toISOString(),
            })
            .eq("id", orderId),
          admin
            ?.from("payments")
            .update({
              status: "failed",
              failure_reason: "Invalid HMAC signature",
              updated_at: new Date().toISOString(),
            })
            .eq("order_id", orderId),
        ]);
      }
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient();
      if (!admin) {
        return NextResponse.json(
          { error: "SUPABASE_SERVICE_ROLE_KEY missing." },
          { status: 503 }
        );
      }

      // Atomic idempotent confirmation + inventory decrement via SQL transaction RPC
      const { data: rpcResult, error: rpcError } = await admin.rpc(
        "confirm_paid_order",
        {
          p_order_id: orderId,
          p_razorpay_order_id: razorpayOrderId,
          p_razorpay_payment_id: razorpayPaymentId,
          p_razorpay_signature: razorpaySignature,
        }
      );

      if (rpcError || !rpcResult?.ok) {
        return NextResponse.json(
          { error: rpcError?.message || "Order record not found." },
          { status: 404 }
        );
      }

      if (!rpcResult.already_paid) {
        await awardOrderPaidRewards(orderId).catch(() => {});
      }

      return NextResponse.json({
        ok: true,
        orderId,
        status: "paid",
        alreadyPaid: Boolean(rpcResult.already_paid),
      });
    }

    const db = getDemoDb();
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (order.paymentStatus !== "paid") {
      order.status = "paid";
      order.paymentStatus = "paid";
      order.razorpayPaymentId = razorpayPaymentId;
    }

    return NextResponse.json({ ok: true, orderId: order.id, status: "paid" });
  } catch {
    return NextResponse.json({ error: "Payment verification error." }, { status: 500 });
  }
}
