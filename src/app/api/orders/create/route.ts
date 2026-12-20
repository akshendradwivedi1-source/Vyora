import { NextRequest, NextResponse } from "next/server";
import { verifyPaymentSchema } from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { checkServerSession } from "@/lib/auth/serverAuth";

/**
 * POST /api/orders/create
 * Returns the confirmed order ONLY after server-verified payment.
 * Prevents clients from forging paid orders without valid Razorpay verification.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await checkServerSession();
    if (!session.demoMode && (!session.authenticated || !session.emailVerified)) {
      return NextResponse.json(
        { error: "Verified account sign-in required." },
        { status: session.authenticated ? 403 : 401 }
      );
    }

    const body = await req.json();
    const parsed = verifyPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Verified payment reference is required to finalize an order." },
        { status: 400 }
      );
    }

    // Forward directly to server-side payment verification logic
    const verifyRes = await fetch(new URL("/api/payment/verify", req.url), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const verifyJson = await verifyRes.json();
    if (!verifyRes.ok) {
      return NextResponse.json(verifyJson, { status: verifyRes.status });
    }

    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient();
      const { data: order } = await admin!
        .from("orders")
        .select("*")
        .eq("id", parsed.data.orderId)
        .maybeSingle();

      return NextResponse.json({ ok: true, order });
    }

    return NextResponse.json({ ok: true, orderId: parsed.data.orderId });
  } catch {
    return NextResponse.json(
      { error: "Unable to finalize order." },
      { status: 500 }
    );
  }
}
