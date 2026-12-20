import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { verifyPaymentSchema } from "@/lib/validation";
import { isRazorpayServerConfigured, isSupabaseConfigured } from "@/lib/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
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
      // Mark failed if possible
      if (isSupabaseConfigured()) {
        const admin = createSupabaseAdminClient();
        await admin
          ?.from("orders")
          .update({ payment_status: "failed", updated_at: new Date().toISOString() })
          .eq("id", orderId);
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

      const { data, error } = await admin
        .from("orders")
        .update({
          status: "confirmed",
          payment_status: "paid",
          razorpay_payment_id: razorpayPaymentId,
          razorpay_signature: razorpaySignature,
          updated_at: new Date().toISOString(),
        })
        .eq("id", orderId)
        .eq("razorpay_order_id", razorpayOrderId)
        .select()
        .single();

      if (error || !data) {
        return NextResponse.json({ error: "Order record not found." }, { status: 404 });
      }

      return NextResponse.json({ ok: true, orderId: data.id, status: "paid" });
    }

    const db = getDemoDb();
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    order.status = "confirmed";
    order.paymentStatus = "paid";
    order.razorpayPaymentId = razorpayPaymentId;

    return NextResponse.json({ ok: true, orderId: order.id, status: "paid" });
  } catch {
    return NextResponse.json({ error: "Payment verification error." }, { status: 500 });
  }
}
