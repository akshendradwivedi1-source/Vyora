import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createOrderSchema } from "@/lib/validation";
import { listProducts } from "@/lib/data/products";
import { calculateCartTotals } from "@/lib/pricing";
import {
  isRazorpayServerConfigured,
  isSupabaseConfigured,
} from "@/lib/config";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { getDemoDb } from "@/lib/store/localDemoStore";
import type { CartItem, OrderRecord } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout details." },
        { status: 400 }
      );
    }

    const { items: rawItems, shippingAddress, notes, mode: requestedMode } = parsed.data;
    const catalog = await listProducts(true);

    // Recalculate prices strictly server-side from authoritative catalog
    const verifiedItems: CartItem[] = [];
    for (const item of rawItems) {
      const product = catalog.find(
        (p) => p.id === item.productId || p.slug === item.slug
      );
      if (!product || !product.isActive) {
        return NextResponse.json(
          { error: `Product "${item.name}" is unavailable.` },
          { status: 400 }
        );
      }
      const pack =
        product.packs.find((pk) => pk.id === item.packId) ?? product.packs[0];
      verifiedItems.push({
        key: `${product.id}:${pack.id}`,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        packId: pack.id,
        packLabel: pack.label,
        cansPerPack: pack.quantity,
        unitPriceInr: pack.priceInr,
        quantity: item.quantity,
        themePrimary: product.theme.primary,
        themeSecondary: product.theme.secondary,
        themeSurface: product.theme.surface,
      });
    }

    const totals = calculateCartTotals(verifiedItems);
    const orderNumber = `VYR-${new Date().getFullYear()}-${Math.floor(
      10000 + Math.random() * 90000
    )}`;

    // Require verified authenticated account when Supabase is configured
    let userId: string | null = null;
    if (isSupabaseConfigured()) {
      const supa = await createSupabaseServerClient();
      const { data } = (await supa?.auth.getUser()) ?? { data: { user: null } };
      if (!data.user) {
        return NextResponse.json(
          { error: "Please sign in to complete your checkout." },
          { status: 401 }
        );
      }
      if (!data.user.email_confirmed_at) {
        return NextResponse.json(
          { error: "Please verify your email address before placing an order." },
          { status: 403 }
        );
      }
      userId = data.user.id;
    }

    const razorpayAvailable = isRazorpayServerConfigured();
    const useDemo = !razorpayAvailable || requestedMode === "demo";

    if (useDemo) {
      const demoOrder: OrderRecord = {
        id: `demo-ord-${Date.now().toString(36)}`,
        orderNumber,
        userId,
        customerEmail: shippingAddress.email,
        customerName: shippingAddress.fullName,
        status: "confirmed",
        paymentStatus: "demo_paid",
        paymentProvider: "demo",
        razorpayOrderId: null,
        razorpayPaymentId: `DEMO_${Date.now().toString(36).toUpperCase()}`,
        subtotalInr: totals.subtotalInr,
        shippingInr: totals.shippingInr,
        totalInr: totals.totalInr,
        items: verifiedItems,
        shippingAddress,
        notes,
        createdAt: new Date().toISOString(),
      };

      // Save into Supabase if available, otherwise local demo memory store
      if (isSupabaseConfigured()) {
        const admin = createSupabaseAdminClient();
        if (admin) {
          const { data: row, error } = await admin
            .from("orders")
            .insert({
              order_number: demoOrder.orderNumber,
              user_id: userId,
              customer_email: demoOrder.customerEmail,
              customer_name: demoOrder.customerName,
              status: "confirmed",
              payment_status: "demo_paid",
              payment_provider: "demo",
              razorpay_payment_id: demoOrder.razorpayPaymentId,
              subtotal_inr: demoOrder.subtotalInr,
              shipping_inr: demoOrder.shippingInr,
              total_inr: demoOrder.totalInr,
              items: demoOrder.items,
              shipping_address: demoOrder.shippingAddress,
              notes: demoOrder.notes ?? null,
            })
            .select()
            .single();

          if (!error && row) {
            demoOrder.id = row.id;
          }
        } else {
          getDemoDb().orders.unshift(demoOrder);
        }
      } else {
        getDemoDb().orders.unshift(demoOrder);
      }

      return NextResponse.json({
        mode: "demo",
        order: demoOrder,
        message: "Demo checkout completed. No real payment was charged.",
      });
    }

    // REAL Razorpay Order Creation (server-side only)
    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!;
    const keySecret = process.env.RAZORPAY_KEY_SECRET!;

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const rpOrder = await razorpay.orders.create({
      amount: Math.round(totals.totalInr * 100), // paise
      currency: "INR",
      receipt: orderNumber,
      notes: {
        customer_email: shippingAddress.email,
        order_number: orderNumber,
      },
    });

    let createdOrderId = `ord-${Date.now().toString(36)}`;
    const pendingOrder: OrderRecord = {
      id: createdOrderId,
      orderNumber,
      userId,
      customerEmail: shippingAddress.email,
      customerName: shippingAddress.fullName,
      status: "pending",
      paymentStatus: "pending",
      paymentProvider: "razorpay",
      razorpayOrderId: rpOrder.id,
      subtotalInr: totals.subtotalInr,
      shippingInr: totals.shippingInr,
      totalInr: totals.totalInr,
      items: verifiedItems,
      shippingAddress,
      notes,
      createdAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient();
      if (!admin) {
        return NextResponse.json(
          { error: "SUPABASE_SERVICE_ROLE_KEY is required to record live orders." },
          { status: 503 }
        );
      }
      const { data: inserted, error } = await admin
        .from("orders")
        .insert({
          order_number: pendingOrder.orderNumber,
          user_id: userId,
          customer_email: pendingOrder.customerEmail,
          customer_name: pendingOrder.customerName,
          status: "pending",
          payment_status: "pending",
          payment_provider: "razorpay",
          razorpay_order_id: rpOrder.id,
          subtotal_inr: pendingOrder.subtotalInr,
          shipping_inr: pendingOrder.shippingInr,
          total_inr: pendingOrder.totalInr,
          items: pendingOrder.items,
          shipping_address: pendingOrder.shippingAddress,
          notes: pendingOrder.notes ?? null,
        })
        .select("id")
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      createdOrderId = inserted.id;
      pendingOrder.id = inserted.id;
    } else {
      getDemoDb().orders.unshift(pendingOrder);
    }

    return NextResponse.json({
      mode: "razorpay",
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || keyId,
      razorpayOrderId: rpOrder.id,
      amount: rpOrder.amount,
      currency: rpOrder.currency,
      order: pendingOrder,
    });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json(
      { error: "Unable to initiate checkout right now." },
      { status: 500 }
    );
  }
}
