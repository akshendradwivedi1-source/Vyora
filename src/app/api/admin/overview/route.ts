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
    return NextResponse.json({
      mode: "demo",
      stats: {
        totalRevenueInr,
        todayRevenueInr: 0,
        monthlyRevenueInr: totalRevenueInr,
        avgOrderValueInr: db.orders.length ? Math.round(totalRevenueInr / db.orders.length) : 0,
        totalOrders: db.orders.length,
        pendingOrdersCount: db.orders.filter((o) => o.status === "pending").length,
        completedOrdersCount: db.orders.filter((o) => o.status === "delivered" || o.status === "paid").length,
        cancelledOrdersCount: db.orders.filter((o) => o.status === "cancelled").length,
        totalProducts: products.length,
        availableInventory: products.reduce((s, p) => s + p.stock, 0),
        totalCustomers: 0,
        repeatCustomersCount: 0,
        totalCansSold,
        lowStockCount: products.filter((p) => p.stock > 0 && p.stock < 40).length,
        outOfStockCount: products.filter((p) => p.stock === 0).length,
        subscribersCount: db.subscribers.length,
      },
      dailyRevenueSeries: [],
      bestSellingProducts: [],
      notifications: [],
      products,
      orders: db.orders,
      customers: [],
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
      admin.from("profiles").select("*").order("created_at", { ascending: false }),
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

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  const paidOrders = orders.filter(
    (o) => (o.paymentStatus === "paid" || o.paymentStatus === "demo_paid") && o.status !== "cancelled"
  );
  const totalRevenueInr = paidOrders.reduce((s, o) => s + Number(o.totalInr ?? 0), 0);
  const todayRevenueInr = paidOrders
    .filter((o) => new Date(o.createdAt).getTime() >= startOfToday)
    .reduce((s, o) => s + Number(o.totalInr ?? 0), 0);
  const monthlyRevenueInr = paidOrders
    .filter((o) => new Date(o.createdAt).getTime() >= startOfMonth)
    .reduce((s, o) => s + Number(o.totalInr ?? 0), 0);
  const avgOrderValueInr = paidOrders.length ? Math.round(totalRevenueInr / paidOrders.length) : 0;

  const pendingOrdersCount = orders.filter(
    (o) => o.status === "pending" || o.status === "processing"
  ).length;
  const completedOrdersCount = orders.filter(
    (o) => o.status === "delivered" || o.status === "paid" || o.status === "confirmed"
  ).length;
  const cancelledOrdersCount = orders.filter((o) => o.status === "cancelled").length;
  const availableInventory = products.reduce((s, p) => s + Number(p.stock ?? 0), 0);
  const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock < 40);
  const outOfStockProducts = products.filter((p) => p.stock === 0);

  // Last 7 days real revenue series
  const dailyRevenueSeries = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (6 - idx));
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const dayEnd = dayStart + 86400000;
    const dayOrders = paidOrders.filter((o) => {
      const ts = new Date(o.createdAt).getTime();
      return ts >= dayStart && ts < dayEnd;
    });
    return {
      label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      revenueInr: dayOrders.reduce((s, o) => s + Number(o.totalInr ?? 0), 0),
      ordersCount: dayOrders.length,
    };
  });

  // Product-wise sales breakdown (best-sellers & least-performing)
  const productSalesMap = new Map<
    string,
    { name: string; unitsSold: number; revenueInr: number }
  >();
  for (const p of products) {
    productSalesMap.set(p.id, { name: p.name, unitsSold: 0, revenueInr: 0 });
  }
  let totalCansSold = 0;
  for (const ord of paidOrders) {
    if (Array.isArray(ord.items)) {
      for (const item of ord.items as Array<{
        productId?: string;
        name?: string;
        cansPerPack?: number;
        quantity?: number;
        unitPriceInr?: number;
      }>) {
        const cans = Number(item.cansPerPack ?? 1) * Number(item.quantity ?? 1);
        totalCansSold += cans;
        const pid = String(item.productId || item.name || "unknown");
        const existing = productSalesMap.get(pid) || {
          name: String(item.name || "Product"),
          unitsSold: 0,
          revenueInr: 0,
        };
        existing.unitsSold += cans;
        existing.revenueInr += Number(item.unitPriceInr ?? 0) * Number(item.quantity ?? 1);
        productSalesMap.set(pid, existing);
      }
    }
  }
  const bestSellingProducts = Array.from(productSalesMap.values()).sort(
    (a, b) => b.revenueInr - a.revenueInr
  );

  const customers = (profilesRaw ?? []).map((p) => {
    const userOrders = orders.filter((o) => o.customerEmail === p.email);
    return {
      id: p.id,
      email: p.email,
      name: p.full_name || p.email,
      phone: p.phone || "",
      avatarUrl: (p as { avatar_url?: string | null }).avatar_url || "",
      role: p.role,
      createdAt: p.created_at,
      ordersCount: userOrders.length,
      totalSpentInr: userOrders.reduce((s, o) => s + Number(o.totalInr ?? 0), 0),
      recentOrders: userOrders.slice(0, 3).map((o) => o.orderNumber),
    };
  });

  const repeatCustomersCount = customers.filter((c) => c.ordersCount >= 2).length;

  // Real notification centre alerts
  const notifications: Array<{
    id: string;
    severity: "info" | "warning" | "error";
    title: string;
    detail: string;
  }> = [];

  for (const p of outOfStockProducts) {
    notifications.push({
      id: `oos-${p.id}`,
      severity: "error",
      title: `Out of Stock: ${p.name}`,
      detail: "Restock immediately to resume sales.",
    });
  }
  for (const p of lowStockProducts) {
    notifications.push({
      id: `low-${p.id}`,
      severity: "warning",
      title: `Low Stock: ${p.name}`,
      detail: `Only ${p.stock} cans remaining in inventory.`,
    });
  }
  for (const o of orders.filter((x) => x.paymentStatus === "failed").slice(0, 5)) {
    notifications.push({
      id: `fail-${o.id}`,
      severity: "error",
      title: `Payment Failed: ${o.orderNumber}`,
      detail: `${o.customerName} (${o.customerEmail}) · ₹${o.totalInr}`,
    });
  }
  for (const o of orders.filter((x) => x.status === "pending").slice(0, 5)) {
    notifications.push({
      id: `pend-${o.id}`,
      severity: "info",
      title: `Pending Order: ${o.orderNumber}`,
      detail: `${o.customerName} · ₹${o.totalInr}`,
    });
  }

  return NextResponse.json({
    mode: "supabase",
    stats: {
      totalRevenueInr,
      todayRevenueInr,
      monthlyRevenueInr,
      avgOrderValueInr,
      totalOrders: orders.length,
      pendingOrdersCount,
      completedOrdersCount,
      cancelledOrdersCount,
      totalProducts: products.length,
      availableInventory,
      totalCustomers: customers.length,
      repeatCustomersCount,
      totalCansSold,
      lowStockCount: lowStockProducts.length,
      outOfStockCount: outOfStockProducts.length,
      subscribersCount: subCount ?? 0,
    },
    dailyRevenueSeries,
    bestSellingProducts,
    notifications,
    products,
    orders,
    customers,
  });
}
