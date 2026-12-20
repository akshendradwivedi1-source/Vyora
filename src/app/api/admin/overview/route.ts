import { NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { isSupabaseConfigured } from "@/lib/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { getDemoDb } from "@/lib/store/localDemoStore";
import { listProducts } from "@/lib/data/products";

export async function GET() {
  const session = await checkServerSession();
  if (!session.isAdmin) {
    return NextResponse.json(
      { error: "Authorized owner admin access required." },
      { status: session.authenticated ? 403 : 401 }
    );
  }

  const products = await listProducts(true);

  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    const totalRevenueInr = db.orders.reduce((s, o) => s + o.totalInr, 0);
    const totalCansSold = db.orders.reduce(
      (s, o) =>
        s +
        o.items.reduce((acc, item) => acc + item.cansPerPack * item.quantity, 0),
      0
    );
    const uniqueCustomers = Array.from(
      new Map(
        db.orders.map((o) => [
          o.customerEmail,
          {
            email: o.customerEmail,
            name: o.customerName,
            ordersCount: db.orders.filter((x) => x.customerEmail === o.customerEmail)
              .length,
            totalSpentInr: db.orders
              .filter((x) => x.customerEmail === o.customerEmail)
              .reduce((a, b) => a + b.totalInr, 0),
          },
        ])
      ).values()
    );

    return NextResponse.json({
      mode: "demo",
      stats: {
        totalRevenueInr,
        totalOrders: db.orders.length,
        totalCansSold,
        lowStockCount: products.filter((p) => p.stock < 40).length,
        subscribersCount: db.subscribers.length,
      },
      products,
      orders: db.orders,
      customers: uniqueCustomers,
    });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY required for admin overview." },
      { status: 503 }
    );
  }

  const [{ data: ordersRaw }, { data: profilesRaw }, { count: subCount }] =
    await Promise.all([
      admin.from("orders").select("*").order("created_at", { ascending: false }),
      admin.from("profiles").select("id, email, full_name, role, created_at"),
      admin.from("newsletter_subscribers").select("*", { count: "exact", head: true }),
    ]);

  const orders = (ordersRaw ?? []).map((row) => ({
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    customerEmail: row.customer_email,
    customerName: row.customer_name,
    status: row.status,
    paymentStatus: row.payment_status,
    paymentProvider: row.payment_provider,
    razorpayPaymentId: row.razorpay_payment_id,
    subtotalInr: row.subtotal_inr,
    shippingInr: row.shipping_inr,
    totalInr: row.total_inr,
    items: row.items ?? [],
    shippingAddress: row.shipping_address,
    createdAt: row.created_at,
  }));

  const totalRevenueInr = orders
    .filter((o) => o.paymentStatus === "paid" || o.paymentStatus === "demo_paid")
    .reduce((s, o) => s + Number(o.totalInr ?? 0), 0);
  const pendingOrdersCount = orders.filter(
    (o) => o.status === "pending" || o.status === "processing"
  ).length;
  const completedOrdersCount = orders.filter(
    (o) => o.status === "delivered" || o.status === "paid" || o.status === "confirmed"
  ).length;
  const availableInventory = products.reduce((s, p) => s + Number(p.stock ?? 0), 0);
  const totalCansSold = orders.reduce(
    (s, o) =>
      s +
      (Array.isArray(o.items)
        ? o.items.reduce(
            (acc: number, item: { cansPerPack?: number; quantity?: number }) =>
              acc + Number(item.cansPerPack ?? 1) * Number(item.quantity ?? 1),
            0
          )
        : 0),
    0
  );

  const customers = (profilesRaw ?? []).map((p) => {
    const userOrders = orders.filter((o) => o.customerEmail === p.email);
    return {
      email: p.email,
      name: p.full_name || p.email,
      role: p.role,
      ordersCount: userOrders.length,
      totalSpentInr: userOrders.reduce((s, o) => s + Number(o.totalInr ?? 0), 0),
      recentOrders: userOrders.slice(0, 3).map((o) => o.orderNumber),
    };
  });

  return NextResponse.json({
    mode: "supabase",
    stats: {
      totalRevenueInr,
      totalOrders: orders.length,
      pendingOrdersCount,
      completedOrdersCount,
      availableInventory,
      totalCustomers: customers.length,
      totalCansSold,
      lowStockCount: products.filter((p) => p.stock < 40).length,
      subscribersCount: subCount ?? 0,
    },
    products,
    orders,
    customers,
  });
}
