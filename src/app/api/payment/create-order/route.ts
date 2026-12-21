import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createOrderSchema } from "@/lib/validation";
import { listProducts } from "@/lib/data/products";
import { calculateCartTotals } from "@/lib/pricing";
import { isRazorpayServerConfigured, isSupabaseConfigured } from "@/lib/config";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import {
  awardOrderPaidRewards,
  reserveCouponForOrder,
  validateCouponForOrder,
} from "@/lib/rewards/engine";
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

    const { items: rawItems, shippingAddress, notes, couponCode, idempotencyKey, mode: requestedMode } =
      parsed.data;

    // Require authenticated & email-verified user when Supabase is active
    let userId: string | null = null;
    if (isSupabaseConfigured()) {
      const supa = await createSupabaseServerClient();
      const { data } = (await supa?.auth.getUser()) ?? { data: { user: null } };
      if (!data.user) {
        return NextResponse.json(
          { error: "Please sign in before proceeding to checkout." },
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

    // Idempotency check (prevents duplicate pending orders on double-click)
    if (idempotencyKey && isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient();
      if (admin) {
        const { data: existing } = await admin
          .from("orders")
          .select("*")
          .eq("idempotency_key", idempotencyKey)
          .maybeSingle();
        if (existing) {
          return NextResponse.json({
            mode: existing.payment_provider,
            idempotent: true,
            keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
            razorpayOrderId: existing.razorpay_order_id,
            amount: Math.round(existing.total_inr * 100),
            currency: "INR",
            order: {
              id: existing.id,
              orderNumber: existing.order_number,
              subtotalInr: existing.subtotal_inr,
              shippingInr: existing.shipping_inr,
              totalInr: existing.total_inr,
              status: existing.status,
              paymentStatus: existing.payment_status,
            },
          });
        }
      }
    }

    // Revalidate authoritative product prices & live inventory strictly on server
    const catalog = await listProducts(true);
    const verifiedItems: CartItem[] = [];
    for (const item of rawItems) {
      const product = catalog.find(
        (p) => p.id === item.productId || p.slug === item.slug
      );
      if (!product || !product.isActive) {
        return NextResponse.json(
          { error: `Product "${item.name}" is currently unavailable.` },
          { status: 400 }
        );
      }
      const pack =
        product.packs.find((pk) => pk.id === item.packId) ?? product.packs[0];
      const requestedCans = pack.quantity * item.quantity;
      if (product.stock < requestedCans) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${product.name}. Available: ${product.stock} can(s).`,
          },
          { status: 409 }
        );
      }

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
        imageUrl: product.imageUrl,
        themePrimary: product.theme.primary,
        themeSecondary: product.theme.secondary,
        themeSurface: product.theme.surface,
        creationId: item.creationId,
        creationName: item.creationName,
        creationImageUrl: item.creationImageUrl,
      });
    }

    const baseTotals = calculateCartTotals(verifiedItems);
    let discountInr = 0;
    let appliedRedemptionId: string | null = null;
    let appliedCouponCode: string | null = null;

    if (couponCode && couponCode.trim() && userId) {
      const couponCheck = await validateCouponForOrder({
        userId,
        couponCode,
        subtotalInr: baseTotals.subtotalInr,
        shippingInr: baseTotals.shippingInr,
      });
      if (!couponCheck.valid) {
        return NextResponse.json(
          { error: couponCheck.error || "Invalid reward coupon." },
          { status: 400 }
        );
      }
      discountInr = couponCheck.discountInr || 0;
      appliedRedemptionId = couponCheck.redemptionId || null;
      appliedCouponCode = couponCheck.couponCode || null;
    }

    const totals = {
      ...baseTotals,
      discountInr,
      totalInr: Math.max(1, baseTotals.totalInr - discountInr),
    };
    const combinedNotes = appliedCouponCode
      ? `${notes ? `${notes} | ` : ""}Coupon: ${appliedCouponCode} (-₹${discountInr})`
      : notes;
    const orderNumber = `VYR-${new Date().getFullYear()}-${Math.floor(
      10000 + Math.random() * 90000
    )}`;

    const razorpayAvailable = isRazorpayServerConfigured();
    const useDemo = !razorpayAvailable || requestedMode === "demo";

    if (useDemo) {
      const demoOrder: OrderRecord = {
        id: `demo-ord-${Date.now().toString(36)}`,
        orderNumber,
        idempotencyKey: idempotencyKey ?? null,
        userId,
        customerEmail: shippingAddress.email,
        customerName: shippingAddress.fullName,
        status: "paid",
        paymentStatus: "demo_paid",
        paymentProvider: "demo",
        razorpayOrderId: null,
        razorpayPaymentId: `DEMO_${Date.now().toString(36).toUpperCase()}`,
        subtotalInr: totals.subtotalInr,
        shippingInr: totals.shippingInr,
        totalInr: totals.totalInr,
        items: verifiedItems,
        shippingAddress,
        notes: combinedNotes,
        createdAt: new Date().toISOString(),
      };

      if (isSupabaseConfigured()) {
        const admin = createSupabaseAdminClient();
        if (admin) {
          const { data: row } = await admin
            .from("orders")
            .insert({
              order_number: demoOrder.orderNumber,
              idempotency_key: idempotencyKey ?? null,
              user_id: userId,
              customer_email: demoOrder.customerEmail,
              customer_name: demoOrder.customerName,
              status: "paid",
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
            .select("id")
            .single();
          if (row) {
            demoOrder.id = row.id;
            await admin.from("order_items").insert(
              verifiedItems.map((it) => ({
                order_id: row.id,
                product_id: it.productId,
                product_name: it.name,
                pack_id: it.packId,
                pack_label: it.packLabel,
                cans_per_pack: it.cansPerPack,
                quantity: it.quantity,
                unit_price_inr: it.unitPriceInr,
                line_total_inr: it.unitPriceInr * it.quantity,
              }))
            );
            if (appliedRedemptionId) {
              await reserveCouponForOrder(appliedRedemptionId, row.id);
            }
            await awardOrderPaidRewards(row.id).catch(() => {});
          }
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

    // REAL Razorpay Order Creation (server-side only; secret never exposed)
    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!;
    const keySecret = process.env.RAZORPAY_KEY_SECRET!;

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const rpOrder = await razorpay.orders.create({
      amount: Math.round(totals.totalInr * 100), // paise
      currency: "INR",
      receipt: orderNumber,
      notes: {
        order_number: orderNumber,
        customer_email: shippingAddress.email,
      },
    });

    const pendingOrder: OrderRecord = {
      id: `ord-${Date.now().toString(36)}`,
      orderNumber,
      idempotencyKey: idempotencyKey ?? null,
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
      notes: combinedNotes,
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
          idempotency_key: idempotencyKey ?? null,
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

      if (error || !inserted) {
        const isMissing =
          error?.code === "PGRST205" ||
          (error?.message || "").toLowerCase().includes("schema cache");
        return NextResponse.json(
          {
            error: isMissing
              ? "Database tables (public.orders, order_items, payments) are not created yet. Run supabase/schema.sql in Supabase Dashboard → SQL Editor before placing orders."
              : error?.message || "Failed to initialize order record.",
            schemaMissing: isMissing,
          },
          { status: isMissing ? 503 : 500 }
        );
      }

      pendingOrder.id = inserted.id;
      if (appliedRedemptionId) {
        await reserveCouponForOrder(appliedRedemptionId, inserted.id);
      }

      const [{ error: itemsErr }, { error: payErr }] = await Promise.all([
        admin.from("order_items").insert(
          verifiedItems.map((it) => ({
            order_id: inserted.id,
            product_id: it.productId,
            product_name: it.name,
            pack_id: it.packId,
            pack_label: it.packLabel,
            cans_per_pack: it.cansPerPack,
            quantity: it.quantity,
            unit_price_inr: it.unitPriceInr,
            line_total_inr: it.unitPriceInr * it.quantity,
          }))
        ),
        admin.from("payments").insert({
          order_id: inserted.id,
          user_id: userId,
          provider: "razorpay",
          razorpay_order_id: rpOrder.id,
          amount_inr: totals.totalInr,
          currency: "INR",
          status: "created",
        }),
      ]);

      if (itemsErr || payErr) {
        // Roll back the incomplete pending order so orphan orders never linger
        await admin.from("orders").delete().eq("id", inserted.id);
        const detail = itemsErr?.message || payErr?.message || "Database write error.";
        const isMissing =
          itemsErr?.code === "PGRST205" ||
          payErr?.code === "PGRST205" ||
          detail.toLowerCase().includes("schema cache");
        return NextResponse.json(
          {
            error: isMissing
              ? "Database tables (public.orders, order_items, payments) are not created yet. Run supabase/schema.sql in Supabase Dashboard → SQL Editor before placing orders."
              : `Failed to save order details: ${detail}`,
            schemaMissing: isMissing,
          },
          { status: isMissing ? 503 : 500 }
        );
      }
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
    console.error("Payment create-order error:", err);
    return NextResponse.json(
      { error: "Unable to create payment order right now." },
      { status: 500 }
    );
  }
}
