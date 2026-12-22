"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Box,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  FileText,
  IndianRupee,
  LayoutDashboard,
  Loader2,
  MapPin,
  Menu,
  Package,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Trophy,
  Truck,
  Upload,
  Users,
  X,
} from "lucide-react";
import { formatInr } from "@/lib/pricing";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/context/AuthContext";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { AdminRewardsTab } from "./AdminRewardsTab";
import { getProductCategories, SHOPPING_CATEGORIES } from "@/lib/categories";
import type { OrderRecord, OrderStatus, Product } from "@/types";

interface AdminOverviewData {
  mode: "demo" | "supabase";
  stats: {
    totalRevenueInr: number;
    todayRevenueInr?: number;
    monthlyRevenueInr?: number;
    avgOrderValueInr?: number;
    totalOrders: number;
    pendingOrdersCount?: number;
    completedOrdersCount?: number;
    cancelledOrdersCount?: number;
    totalProducts?: number;
    availableInventory?: number;
    totalCustomers?: number;
    repeatCustomersCount?: number;
    totalCansSold: number;
    lowStockCount: number;
    outOfStockCount?: number;
    subscribersCount: number;
  };
  dailyRevenueSeries?: Array<{ label: string; revenueInr: number; ordersCount: number }>;
  bestSellingProducts?: Array<{ name: string; unitsSold: number; revenueInr: number }>;
  notifications?: Array<{
    id: string;
    severity: "info" | "warning" | "error";
    title: string;
    detail: string;
  }>;
  products: Product[];
  orders: OrderRecord[];
  customers: {
    id?: string;
    email: string;
    name: string;
    phone?: string;
    avatarUrl?: string;
    role?: string;
    createdAt?: string;
    ordersCount: number;
    totalSpentInr: number;
    recentOrders?: string[];
  }[];
}

interface AdminShipmentRow {
  id: string;
  orderId: string;
  awbNumber?: string | null;
  courierName?: string | null;
  status: string;
  statusLabel?: string;
  latestLocation?: string | null;
  isDelayed?: boolean;
  isDemo?: boolean;
}

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "payment_failed",
  "paid",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

type AdminTab =
  | "overview"
  | "products"
  | "orders"
  | "inventory"
  | "customers"
  | "shipments"
  | "rewards"
  | "analytics"
  | "notifications"
  | "content"
  | "security";

const SIDEBAR_ITEMS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Executive", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Box },
  { id: "orders", label: "Orders", icon: Package },
  { id: "inventory", label: "Inventory", icon: AlertTriangle },
  { id: "customers", label: "Customers", icon: Users },
  { id: "shipments", label: "Shipments", icon: Truck },
  { id: "rewards", label: "Rewards", icon: Trophy },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "content", label: "Website CMS", icon: FileText },
  { id: "security", label: "Security", icon: ShieldCheck },
];

export function AdminDashboardClient() {
  const { user, profile } = useAuth();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [shipments, setShipments] = useState<AdminShipmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { pushToast } = useToast();

  // Search & filters
  const [orderQuery, setOrderQuery] = useState("");
  const [orderFilter, setOrderFilter] = useState("all");
  const [customerQuery, setCustomerQuery] = useState("");
  const [productQuery, setProductQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  // Add/Edit product state
  const [showAddForm, setShowAddForm] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    shortName: "",
    slug: "",
    category: "Citrus",
    tagline: "",
    description: "",
    priceInr: "159",
    stock: "120",
    caffeineMg: "145",
    imageUrl: "",
    primaryColor: "#C8FF2E",
    secondaryColor: "#00D67D",
    surfaceColor: "#09170D",
  });
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  // Website CMS preview state
  const [cmsBanner, setCmsBanner] = useState("Free Pan-India shipping on orders ₹599+ ✨");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/overview");
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to load admin dashboard.");
        return;
      }
      setData(json);
    } catch {
      setError("Network error while loading admin data.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadShipments = useCallback(async () => {
    const res = await fetch("/api/admin/shipments");
    if (!res.ok) return;
    const json = await res.json();
    setShipments(Array.isArray(json.shipments) ? json.shipments : []);
  }, []);

  useEffect(() => {
    loadOverview();
    loadShipments();
    try {
      const savedBanner = window.localStorage.getItem("vyora_cms_banner");
      if (savedBanner) setCmsBanner(savedBanner);
    } catch {}
  }, [loadOverview, loadShipments]);

  const filteredOrders = useMemo(() => {
    if (!data) return [];
    const q = orderQuery.trim().toLowerCase();
    return data.orders
      .filter((o) => (orderFilter === "all" ? true : o.status === orderFilter))
      .filter(
        (o) =>
          !q ||
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerEmail.toLowerCase().includes(q)
      );
  }, [data, orderQuery, orderFilter]);

  const filteredCustomers = useMemo(() => {
    if (!data) return [];
    const q = customerQuery.trim().toLowerCase();
    return data.customers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [data, customerQuery]);

  const filteredProducts = useMemo(() => {
    if (!data) return [];
    const q = productQuery.trim().toLowerCase();
    return data.products.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [data, productQuery]);

  const handleUploadImage = async (file: File, target: "new" | "edit") => {
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        pushToast(json.error || "Image upload failed.", "error");
        return;
      }
      if (target === "new") setNewProduct((prev) => ({ ...prev, imageUrl: json.imageUrl }));
      else if (editing) setEditing({ ...editing, imageUrl: json.imageUrl });
      pushToast("Image uploaded!");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newProduct,
          priceInr: Number(newProduct.priceInr),
          stock: Number(newProduct.stock),
          caffeineMg: Number(newProduct.caffeineMg),
          flavorNotes: [newProduct.category, "Botanical Spark"],
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        pushToast(json.error || "Failed to add product.", "error");
        return;
      }
      pushToast(`${json.product.name} added!`);
      setShowAddForm(false);
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatch = async (id: string, patch: Record<string, unknown>) => {
    const res = await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      pushToast("Update failed.", "error");
      return;
    }
    pushToast("Product updated.");
    await loadOverview();
  };

  const handleStockAdjust = async (productId: string, delta: number, reason: string) => {
    const res = await fetch("/api/admin/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, delta, reason }),
    });
    const json = await res.json();
    if (!res.ok) {
      pushToast(json.error || "Stock adjustment failed.", "error");
      return;
    }
    pushToast(`Stock updated to ${json.stock} cans.`);
    await loadOverview();
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    if (!res.ok) {
      pushToast("Could not update order status.", "error");
      return;
    }
    pushToast(`Order marked ${status.replace("_", " ")}.`);
    await loadOverview();
  };

  const handleExportCsv = () => {
    if (!data) return;
    const rows = [
      ["Order Number", "Customer", "Email", "Status", "Payment Status", "Total INR", "Created At"],
      ...data.orders.map((o) => [
        o.orderNumber,
        `"${o.customerName}"`,
        o.customerEmail,
        o.status,
        o.paymentStatus,
        String(o.totalInr),
        o.createdAt,
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `vyora-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    pushToast("CSV report exported!");
  };

  if (loading && !data) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#C8FF2E]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-3xl border border-rose-500/35 bg-rose-500/10 p-8 text-center text-rose-200">
        <p className="font-heading text-lg font-bold">Admin access denied</p>
        <p className="mt-2 text-sm">{error || "Authorized owner login required."}</p>
      </div>
    );
  }

  const maxDailyRev = Math.max(
    1,
    ...(data.dailyRevenueSeries ?? []).map((d) => d.revenueInr)
  );
  const unreadAlerts = (data.notifications ?? []).length;

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      {/* Collapsible SaaS Sidebar */}
      <aside
        className={`shrink-0 rounded-3xl border border-white/10 bg-[#0D0E15] p-3 transition-all duration-300 ${
          sidebarOpen ? "w-full lg:w-60" : "w-full lg:w-[72px]"
        }`}
      >
        <div className="flex items-center justify-between px-2 py-2 border-b border-white/10 mb-2">
          {sidebarOpen && (
            <span className="font-heading text-xs font-extrabold uppercase tracking-[0.2em] text-[#C8FF2E]">
              VYORA Ops
            </span>
          )}
          <button
            type="button"
            onClick={() => setSidebarOpen((o) => !o)}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 text-white/75 hover:border-[#C8FF2E] hover:text-[#C8FF2E] cursor-pointer"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 whitespace-nowrap rounded-2xl px-3.5 py-2.5 text-xs font-heading font-bold transition cursor-pointer ${
                  active
                    ? "bg-[#C8FF2E] text-[#070A05]"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {sidebarOpen && <span>{item.label}</span>}
                {sidebarOpen && item.id === "notifications" && unreadAlerts > 0 && (
                  <span className="ml-auto rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] text-white">
                    {unreadAlerts}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="min-w-0 flex-1 space-y-6">
        {/* Top Professional Admin Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#0D0E15] px-5 py-3.5">
          <div>
            <h2 className="font-display text-xl font-extrabold text-white capitalize">
              {tab === "overview" ? "Executive Dashboard" : tab}
            </h2>
            <p className="text-[11px] text-white/45">
              Live data mode: <strong className="text-[#C8FF2E] uppercase">{data.mode}</strong>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setTab("notifications")}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white/80 hover:border-[#C8FF2E] cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadAlerts > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                  {unreadAlerts}
                </span>
              )}
            </button>
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/40 pl-1.5 pr-3 py-1">
              <UserAvatar src={profile?.avatarUrl} name={profile?.fullName} email={user?.email} size="sm" />
              <span className="hidden sm:inline text-xs font-heading font-bold text-white">
                {profile?.fullName || "Owner Admin"}
              </span>
            </div>
          </div>
        </div>

        {/* EXECUTIVE DASHBOARD */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "Total Revenue", value: formatInr(data.stats.totalRevenueInr), icon: IndianRupee, accent: "#C8FF2E" },
                { label: "Today's Revenue", value: formatInr(data.stats.todayRevenueInr ?? 0), icon: IndianRupee, accent: "#1FE4D4" },
                { label: "Monthly Revenue", value: formatInr(data.stats.monthlyRevenueInr ?? 0), icon: BarChart3, accent: "#FFE436" },
                { label: "Total Orders", value: String(data.stats.totalOrders), icon: ShoppingBag, accent: "#00E5FF" },
                { label: "Pending Orders", value: String(data.stats.pendingOrdersCount ?? 0), icon: Clock, accent: "#FFD60A" },
                { label: "Completed Orders", value: String(data.stats.completedOrdersCount ?? 0), icon: CheckCircle2, accent: "#00D67D" },
                { label: "Total Customers", value: String(data.stats.totalCustomers ?? data.customers.length), icon: Users, accent: "#A866FF" },
                { label: "Low-Stock SKUs", value: String(data.stats.lowStockCount), icon: AlertTriangle, accent: "#FF2E88" },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <motion.div
                    key={kpi.label}
                    whileHover={{ y: -3 }}
                    className="rounded-3xl border border-white/10 bg-[#0D0E15] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-heading font-semibold uppercase tracking-wider text-white/50">
                        {kpi.label}
                      </p>
                      <Icon className="h-4 w-4" style={{ color: kpi.accent }} />
                    </div>
                    <p className="mt-2.5 font-display text-2xl sm:text-3xl font-extrabold text-white">
                      {kpi.value}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {/* 7-Day Real Revenue Bar Chart + Best-Sellers */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 lg:col-span-7">
                <h3 className="font-heading text-base font-bold text-white">
                  7-Day Revenue Trend (Actual Paid Orders)
                </h3>
                <div className="mt-6 flex h-44 items-end gap-3">
                  {(data.dailyRevenueSeries ?? []).map((pt) => {
                    const pct = Math.max(6, Math.round((pt.revenueInr / maxDailyRev) * 100));
                    return (
                      <div key={pt.label} className="flex flex-1 flex-col items-center gap-2">
                        <span className="text-[10px] font-bold text-white/60">
                          {pt.revenueInr > 0 ? `₹${pt.revenueInr}` : "—"}
                        </span>
                        <div className="flex h-32 w-full items-end">
                          <div
                            className="w-full rounded-t-xl bg-gradient-to-t from-[#0F3526] to-[#C8FF2E] transition-all"
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-white/45">{pt.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 lg:col-span-5">
                <h3 className="font-heading text-base font-bold text-white">Best-Selling Products</h3>
                <div className="mt-4 space-y-3">
                  {(data.bestSellingProducts ?? []).slice(0, 5).map((bp) => (
                    <div
                      key={bp.name}
                      className="flex items-center justify-between rounded-2xl bg-black/35 px-4 py-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-white">{bp.name}</p>
                        <p className="text-white/50">{bp.unitsSold} cans sold</p>
                      </div>
                      <span className="font-heading font-extrabold text-[#C8FF2E]">
                        {formatInr(bp.revenueInr)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS MANAGEMENT */}
        {tab === "products" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                <input
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  placeholder="Search products..."
                  className="rounded-full border border-white/15 bg-black/40 pl-9 pr-4 py-2 text-xs text-white"
                />
              </div>
              <button
                onClick={() => setShowAddForm((p) => !p)}
                className="inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-5 py-2.5 font-heading text-xs font-extrabold text-[#070A05] cursor-pointer"
              >
                <Plus className="h-4 w-4" /> {showAddForm ? "Cancel" : "Add Product"}
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleAddProduct}
                className="grid gap-3 rounded-3xl border border-[#C8FF2E]/30 bg-[#0D0E15] p-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                <input required placeholder="Full Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="rounded-xl border border-white/15 bg-black/40 px-4 py-2 text-xs text-white" />
                <input required placeholder="Short Name" value={newProduct.shortName} onChange={(e) => setNewProduct({ ...newProduct, shortName: e.target.value })} className="rounded-xl border border-white/15 bg-black/40 px-4 py-2 text-xs text-white" />
                <input required placeholder="slug" value={newProduct.slug} onChange={(e) => setNewProduct({ ...newProduct, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} className="rounded-xl border border-white/15 bg-black/40 px-4 py-2 text-xs text-white" />
                <input required placeholder="Category" value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} className="rounded-xl border border-white/15 bg-black/40 px-4 py-2 text-xs text-white" />
                <input required type="number" placeholder="Price INR" value={newProduct.priceInr} onChange={(e) => setNewProduct({ ...newProduct, priceInr: e.target.value })} className="rounded-xl border border-white/15 bg-black/40 px-4 py-2 text-xs text-white" />
                <input required type="number" placeholder="Stock Qty" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} className="rounded-xl border border-white/15 bg-black/40 px-4 py-2 text-xs text-white" />
                <input required placeholder="Tagline" value={newProduct.tagline} onChange={(e) => setNewProduct({ ...newProduct, tagline: e.target.value })} className="sm:col-span-2 lg:col-span-3 rounded-xl border border-white/15 bg-black/40 px-4 py-2 text-xs text-white" />
                <textarea required rows={2} placeholder="Description / Regulatory notes" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} className="sm:col-span-2 lg:col-span-3 rounded-xl border border-white/15 bg-black/40 px-4 py-2 text-xs text-white" />
                <div className="sm:col-span-2 flex items-center gap-2">
                  <input placeholder="Image URL" value={newProduct.imageUrl} onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })} className="flex-1 rounded-xl border border-white/15 bg-black/40 px-4 py-2 text-xs text-white" />
                  <label className="rounded-full border border-white/20 px-4 py-2 text-xs text-white cursor-pointer">
                    <Upload className="inline h-3.5 w-3.5 mr-1" />
                    {uploadingImage ? "..." : "Upload"}
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUploadImage(f, "new"); }} />
                  </label>
                </div>
                <button type="submit" disabled={saving} className="rounded-full bg-[#C8FF2E] py-2 font-heading text-xs font-extrabold text-[#070A05] cursor-pointer">
                  {saving ? "Saving..." : "Save Product"}
                </button>
              </form>
            )}

            <div className="grid gap-3">
              {filteredProducts.map((product) => (
                <div key={product.id} className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#0D0E15] p-5">
                  <div className="flex items-center gap-4">
                    <span className="h-12 w-9 shrink-0 rounded-xl border border-white/20" style={{ background: `linear-gradient(155deg, ${product.theme.primary}, ${product.theme.secondary})` }} />
                    <div>
                      <p className="font-heading text-sm font-bold text-white">{product.name}</p>
                      <p className="text-xs text-white/50">{product.category} · {formatInr(product.priceInr)}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${product.stock === 0 ? "bg-rose-500/20 text-rose-300" : product.stock < 40 ? "bg-amber-400/20 text-amber-300" : "bg-white/10 text-white"}`}>
                      Stock: {product.stock}
                    </span>
                    <button onClick={() => handleQuickPatch(product.id, { isActive: !product.isActive })} className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase cursor-pointer ${product.isActive ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-white/50"}`}>
                      {product.isActive ? "Active" : "Archived"}
                    </button>
                    <button onClick={() => setEditing(product)} className="rounded-full border border-white/15 p-2 text-white/75 hover:text-[#C8FF2E] cursor-pointer" aria-label="Edit">
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={async () => { if (!window.confirm(`Delete "${product.name}"?`)) return; await fetch(`/api/products/${product.id}`, { method: "DELETE" }); await loadOverview(); }} className="rounded-full border border-white/10 p-2 text-white/50 hover:text-rose-400 cursor-pointer" aria-label="Delete">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS MANAGEMENT */}
        {tab === "orders" && (
          <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                <input value={orderQuery} onChange={(e) => setOrderQuery(e.target.value)} placeholder="Search order ID, name, email..." className="rounded-full border border-white/15 bg-black/40 pl-9 pr-4 py-2 text-xs text-white" />
              </div>
              <select value={orderFilter} onChange={(e) => setOrderFilter(e.target.value)} className="rounded-full border border-white/15 bg-black/40 px-4 py-2 text-xs text-white">
                <option value="all">All Statuses</option>
                {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
              </select>
            </div>

            <div className="space-y-3">
              {filteredOrders.map((ord) => (
                <div key={ord.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/35 p-4">
                  <div>
                    <p className="font-heading text-sm font-bold text-white">{ord.orderNumber} · {formatInr(ord.totalInr)}</p>
                    <p className="text-xs text-white/60">{ord.customerName} ({ord.customerEmail}) · {ord.paymentStatus}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => setSelectedOrder(ord)} className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-white hover:border-[#C8FF2E] cursor-pointer">
                      Details
                    </button>
                    <select value={ord.status} onChange={(e) => handleOrderStatus(ord.id, e.target.value as OrderStatus)} className="rounded-full border border-white/20 bg-black/60 px-3 py-1.5 text-xs font-bold uppercase text-[#C8FF2E]">
                      {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INVENTORY MANAGEMENT */}
        {tab === "inventory" && (
          <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 space-y-4">
            <h3 className="font-heading text-base font-bold text-white">Inventory Control &amp; Restock</h3>
            <div className="space-y-3">
              {data.products.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/35 p-4">
                  <div>
                    <p className="font-bold text-white text-sm">{p.name}</p>
                    <p className="text-xs text-white/50">
                      Current stock: <strong className={p.stock === 0 ? "text-rose-400" : p.stock < 40 ? "text-amber-300" : "text-[#C8FF2E]"}>{p.stock} cans</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => handleStockAdjust(p.id, -10, "Admin manual reduction")} className="rounded-full border border-white/20 px-3 py-1 text-xs font-bold text-white hover:border-rose-400 cursor-pointer">-10</button>
                    <button type="button" onClick={() => handleStockAdjust(p.id, 10, "Admin manual restock")} className="rounded-full border border-white/20 px-3 py-1 text-xs font-bold text-[#C8FF2E] hover:border-[#C8FF2E] cursor-pointer">+10</button>
                    <button type="button" onClick={() => handleStockAdjust(p.id, 50, "Batch restock")} className="rounded-full bg-[#C8FF2E] px-3 py-1 text-xs font-extrabold text-[#070A05] cursor-pointer">+50</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CUSTOMERS */}
        {tab === "customers" && (
          <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 space-y-4">
            <div className="relative max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
              <input value={customerQuery} onChange={(e) => setCustomerQuery(e.target.value)} placeholder="Search customers..." className="w-full rounded-full border border-white/15 bg-black/40 pl-9 pr-4 py-2 text-xs text-white" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 uppercase text-white/45">
                  <tr>
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Phone</th>
                    <th className="py-3 pr-4">Orders</th>
                    <th className="py-3">Spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredCustomers.map((c) => (
                    <tr key={c.email}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar src={c.avatarUrl} name={c.name} email={c.email} size="sm" />
                          <span className="font-semibold text-white">{c.name}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-white/65">{c.email}</td>
                      <td className="py-3 pr-4 text-white/55">{c.phone || "—"}</td>
                      <td className="py-3 pr-4 text-white">{c.ordersCount}</td>
                      <td className="py-3 font-bold text-[#C8FF2E]">{formatInr(c.totalSpentInr)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SHIPMENTS */}
        {tab === "shipments" && (
          <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-white">Shipments Overview</h3>
              <Link href="/track/demo-preview" className="inline-flex items-center gap-1.5 rounded-full border border-[#C8FF2E]/40 bg-[#C8FF2E]/10 px-4 py-1.5 text-xs font-bold text-[#C8FF2E]">
                <MapPin className="h-3.5 w-3.5" /> Tracking Map
              </Link>
            </div>
            {shipments.length === 0 ? (
              <p className="text-xs text-white/50">No shipments recorded yet.</p>
            ) : (
              shipments.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-black/35 p-4 text-xs">
                  <span className="font-mono text-white">{s.orderId}</span>
                  <span className="text-white/70">{s.courierName || "Pending"} · {s.awbNumber || "—"}</span>
                  <Link href={`/track/${s.orderId}`} className="text-[#C8FF2E] underline">Track</Link>
                </div>
              ))
            )}
          </div>
        )}

        {/* REWARDS */}
        {tab === "rewards" && <AdminRewardsTab />}

        {/* ANALYTICS & BI */}
        {tab === "analytics" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-white">Business Intelligence &amp; Exports</h3>
              <button type="button" onClick={handleExportCsv} className="inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-5 py-2 text-xs font-heading font-extrabold text-[#070A05] cursor-pointer">
                <Download className="h-4 w-4" /> Export Orders CSV
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-5">
                <p className="text-xs text-white/50">Average Order Value</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-[#C8FF2E]">{formatInr(data.stats.avgOrderValueInr ?? 0)}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-5">
                <p className="text-xs text-white/50">Repeat Customers</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-[#1FE4D4]">{data.stats.repeatCustomersCount ?? 0}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-5">
                <p className="text-xs text-white/50">Cancelled Orders</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-rose-400">{data.stats.cancelledOrdersCount ?? 0}</p>
              </div>
            </div>
          </div>
        )}

        {/* NOTIFICATIONS */}
        {tab === "notifications" && (
          <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 space-y-3">
            <h3 className="font-heading text-base font-bold text-white">Live Notification Centre</h3>
            {(data.notifications ?? []).length === 0 ? (
              <p className="text-sm text-white/50">All clear! Zero pending alerts.</p>
            ) : (
              (data.notifications ?? []).map((n) => (
                <div key={n.id} className={`rounded-2xl border p-4 text-xs ${n.severity === "error" ? "border-rose-500/35 bg-rose-500/10 text-rose-200" : n.severity === "warning" ? "border-amber-400/35 bg-amber-400/10 text-amber-200" : "border-white/10 bg-black/35 text-white/80"}`}>
                  <p className="font-heading font-bold">{n.title}</p>
                  <p className="mt-1 opacity-80">{n.detail}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* WEBSITE CMS */}
        {tab === "content" && (
          <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 space-y-4">
            <h3 className="font-heading text-base font-bold text-white">Website Announcement Banner (CMS)</h3>
            <input value={cmsBanner} onChange={(e) => setCmsBanner(e.target.value)} className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white" />
            <button
              type="button"
              onClick={() => {
                try { window.localStorage.setItem("vyora_cms_banner", cmsBanner); } catch {}
                pushToast("Banner saved locally for preview.");
              }}
              className="rounded-full bg-[#C8FF2E] px-6 py-2.5 font-heading text-xs font-extrabold text-[#070A05] cursor-pointer"
            >
              Save Announcement
            </button>
          </div>
        )}

        {/* SECURITY */}
        {tab === "security" && (
          <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 space-y-3 text-sm text-white/75">
            <div className="flex items-center gap-2 text-[#C8FF2E] font-heading font-bold">
              <ShieldCheck className="h-5 w-5" /> Exclusive Owner Authorization Active
            </div>
            <p>Authorized Admin: <strong className="text-white">akshendra.dwivedi1@gmail.com</strong></p>
            <p>All administrative APIs enforce server-side session verification, owner email matching, and Supabase Row Level Security.</p>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#0D0E15] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-extrabold text-white">{selectedOrder.orderNumber}</h3>
              <button onClick={() => setSelectedOrder(null)} className="text-white/60 hover:text-white cursor-pointer"><X className="h-5 w-5" /></button>
            </div>
            <p className="text-xs text-white/70">{selectedOrder.customerName} · {selectedOrder.customerEmail}</p>
            <p className="text-xs text-white/55">Payment: {selectedOrder.paymentProvider} ({selectedOrder.paymentStatus}) {selectedOrder.razorpayPaymentId ? `· ${selectedOrder.razorpayPaymentId}` : ""}</p>
            <p className="text-xs text-white/65">
              {selectedOrder.shippingAddress.line1}, {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} – {selectedOrder.shippingAddress.postalCode}
            </p>
            <ul className="divide-y divide-white/10 rounded-xl bg-black/35 px-4 text-xs">
              {selectedOrder.items.map((it) => (
                <li key={it.key} className="flex justify-between py-2.5 text-white">
                  <span>{it.name} ({it.packLabel} × {it.quantity})</span>
                  <span>{formatInr(it.unitPriceInr * it.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {editing && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
          <form onSubmit={async (e) => { e.preventDefault(); setSaving(true); await handleQuickPatch(editing.id, { name: editing.name, tagline: editing.tagline, description: editing.description, category: editing.category, categories: getProductCategories(editing), priceInr: editing.priceInr, stock: editing.stock, imageUrl: editing.imageUrl ?? "", isActive: editing.isActive }); setSaving(false); setEditing(null); }} className="w-full max-w-xl space-y-4 rounded-[32px] border border-white/15 bg-[#0D0E15] p-7 my-8">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-extrabold text-white">Edit Product</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-white/50 hover:text-white cursor-pointer"><X className="h-5 w-5" /></button>
            </div>
            <input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
            <input required value={editing.tagline} onChange={(e) => setEditing({ ...editing, tagline: e.target.value })} className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
            <textarea required rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
            <div className="grid grid-cols-2 gap-3">
              <input required type="number" value={editing.priceInr} onChange={(e) => setEditing({ ...editing, priceInr: Number(e.target.value) })} className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
              <input required type="number" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })} className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
            </div>

            {/* Multi-Category Shopping Tag Picker */}
            <div className="space-y-2 rounded-2xl border border-white/10 bg-black/35 p-4">
              <p className="text-xs font-heading font-bold uppercase tracking-wider text-[#C8FF2E]">
                Shopping Categories (Assign Verified Attributes)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SHOPPING_CATEGORIES.map((cat) => {
                  const currentCats = getProductCategories(editing);
                  const active = currentCats.includes(cat.slug);
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => {
                        const next = active
                          ? currentCats.filter((c) => c !== cat.slug)
                          : [...currentCats, cat.slug];
                        setEditing({ ...editing, categories: next });
                      }}
                      className={`rounded-full px-3 py-1 text-[11px] font-heading font-bold transition cursor-pointer ${
                        active
                          ? "bg-[#C8FF2E] text-[#070A05]"
                          : "border border-white/20 bg-white/5 text-white/70 hover:text-white"
                      }`}
                    >
                      {cat.emoji} {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-white/20 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer">Cancel</button>
              <button type="submit" disabled={saving} className="rounded-full bg-[#C8FF2E] px-6 py-2.5 font-heading text-xs font-extrabold text-[#070A05] cursor-pointer">{saving ? "Saving..." : "Save Changes"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
