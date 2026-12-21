import { NextRequest, NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { validateCouponForOrder } from "@/lib/rewards/engine";

export async function POST(req: NextRequest) {
  const session = await checkServerSession();
  if (!session.authenticated || !session.userId || !session.emailVerified) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const body = await req.json();
  const couponCode = String(body.couponCode || "");
  const subtotalInr = Number(body.subtotalInr || 0);
  const shippingInr = Number(body.shippingInr || 0);

  const result = await validateCouponForOrder({
    userId: session.userId,
    couponCode,
    subtotalInr,
    shippingInr,
  });

  if (!result.valid) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json(result);
}
