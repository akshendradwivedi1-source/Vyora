"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Clock,
  Edit3,
  IndianRupee,
  Loader2,
  MapPin,
  Package,
  Plus,
  Search,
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
import { AdminRewardsTab } from "./AdminRewardsTab";
import type { OrderRecord, OrderStatus, Product } from "@/types";

interface AdminOverviewData {
  mode: "demo" | "supabase";
  stats: {
    totalRevenueInr: number;
    totalOrders: number;
    pendingOrdersCount?: number;
    completedOrdersCount?: number;
    availableInventory?: number;
    totalCustomers?: number;
    totalCansSold: number;
    lowStockCount: number;
    subscribersCount: number;
  };
  products: Product[];
  orders: OrderRecord[];
  customers: {
    email: string;
    name: string;
    role?: string;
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
  locationSource?: "gps" | "hub_scan";
  estimatedDelivery?: string | null;
  isDelayed?: boolean;
  isDemo?: boolean;
  lastTrackedAt?: string | null;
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

export function AdminDashboardClient() {
  const [tab, setTab] = useState<
    "overview" | "products" | "orders" | "shipments" | "rewards" | "customers"
  >("overview");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [shipments, setShipments] = useState<AdminShipmentRow[]>([]);
  const [shipmentsMode, setShipmentsMode] = useState<string>("");
  const [shipmentsLoading, setShipmentsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { pushToast } = useToast();

  // Orders search & filter
  const [orderQuery, setOrderQuery] = useState("");
  const [orderFilter, setOrderFilter] = useState<string>("all");

  // Add Product state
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

  // Edit product modal state
  const [editing, setEditing] = useState<Product | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/overview");
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to load admin dashboard.");
        setLoading(false);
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
    setShipmentsLoading(true);
    try {
      const res = await fetch("/api/admin/shipments");
      if (!res.ok) return;
      const json = await res.json();
      setShipments(Array.isArray(json.shipments) ? json.shipments : []);
      setShipmentsMode(String(json.mode || ""));
    } finally {
      setShipmentsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
    loadShipments();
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
      if (target === "new") {
        setNewProduct((prev) => ({ ...prev, imageUrl: json.imageUrl }));
      } else if (editing) {
        setEditing({ ...editing, imageUrl: json.imageUrl });
      }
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
        setSaving(false);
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

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await handleQuickPatch(editing.id, {
        name: editing.name,
        tagline: editing.tagline,
        description: editing.description,
        category: editing.category,
        priceInr: editing.priceInr,
        stock: editing.stock,
        imageUrl: editing.imageUrl ?? "",
        isActive: editing.isActive,
      });
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (!res.ok) {
      pushToast("Could not delete product.", "error");
      return;
    }
    pushToast(`${name} deleted.`);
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

  const totalInventory =
    data.stats.availableInventory ??
    data.products.reduce((s, p) => s + p.stock, 0);

  return (
    <div className="space-y-8">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "overview", label: "Overview", icon: IndianRupee },
          { id: "products", label: `Products (${data.products.length})`, icon: Box },
          { id: "orders", label: `Orders (${data.orders.length})`, icon: Package },
          { id: "shipments", label: `Shipments (${shipments.length})`, icon: Truck },
          { id: "rewards", label: "Rewards", icon: Trophy },
          { id: "customers", label: `Customers (${data.customers.length})`, icon: Users },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-heading text-xs font-bold transition cursor-pointer ${
                active
                  ? "bg-[#C8FF2E] text-[#070A05]"
                  : "border border-white/15 bg-white/5 text-white/75 hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Overview KPIs */}
      {tab === "overview" && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Revenue", value: formatInr(data.stats.totalRevenueInr), icon: IndianRupee, accent: "#C8FF2E" },
              { label: "Total Orders", value: String(data.stats.totalOrders), icon: ShoppingBag, accent: "#00E5FF" },
              { label: "Pending Orders", value: String(data.stats.pendingOrdersCount ?? 0), icon: Clock, accent: "#FFD60A" },
              { label: "Completed Orders", value: String(data.stats.completedOrdersCount ?? 0), icon: CheckCircle2, accent: "#00D67D" },
              { label: "Cans Sold", value: String(data.stats.totalCansSold), icon: Box, accent: "#FF841F" },
              { label: "Available Inventory", value: `${totalInventory} cans`, icon: Package, accent: "#A866FF" },
              { label: "Total Customers", value: String(data.stats.totalCustomers ?? data.customers.length), icon: Users, accent: "#00E5FF" },
              { label: "Low Stock SKUs", value: String(data.stats.lowStockCount), icon: AlertTriangle, accent: "#FF2E88" },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <motion.div
                  key={kpi.label}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 transition-colors hover:border-white/25"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-heading font-semibold uppercase tracking-wider text-white/50">
                      {kpi.label}
                    </p>
                    <Icon className="h-4 w-4" style={{ color: kpi.accent }} />
                  </div>
                  <p className="mt-3 font-display text-3xl font-extrabold text-white">
                    {kpi.value}
                  </p>
                </motion.div>
              );
            })}
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6">
            <h2 className="font-heading text-lg font-bold text-white">Recent Transactions</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 text-xs uppercase text-white/45">
                  <tr>
                    <th className="py-3 pr-4">Order #</th>
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Amount</th>
                    <th className="py-3 pr-4">Payment</th>
                    <th className="py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {data.orders.slice(0, 8).map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-3.5 pr-4 font-heading font-semibold text-white">
                        {ord.orderNumber}
                      </td>
                      <td className="py-3.5 pr-4 text-white/75">{ord.customerName}</td>
                      <td className="py-3.5 pr-4 font-heading font-bold text-white">
                        {formatInr(ord.totalInr)}
                      </td>
                      <td className="py-3.5 pr-4 text-xs uppercase text-white/60">
                        {ord.paymentStatus.replace("_", " ")}
                      </td>
                      <td className="py-3.5">
                        <span className="rounded-full bg-[#C8FF2E]/15 px-3 py-1 text-[10px] font-heading font-bold uppercase text-[#C8FF2E]">
                          {ord.status.replace("_", " ")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Products Management */}
      {tab === "products" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-extrabold text-white">
              Products &amp; Inventory
            </h2>
            <button
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-5 py-2.5 font-heading text-xs font-extrabold text-[#070A05] hover:bg-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              {showAddForm ? "Cancel" : "Add Product"}
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddProduct}
              className="grid gap-4 rounded-3xl border border-[#C8FF2E]/30 bg-[#0D0E15] p-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              <input required placeholder="Full Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
              <input required placeholder="Short Name" value={newProduct.shortName} onChange={(e) => setNewProduct({ ...newProduct, shortName: e.target.value })} className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
              <input required placeholder="slug" value={newProduct.slug} onChange={(e) => setNewProduct({ ...newProduct, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
              <input required placeholder="Category" value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
              <input required type="number" placeholder="Price INR" value={newProduct.priceInr} onChange={(e) => setNewProduct({ ...newProduct, priceInr: e.target.value })} className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
              <input required type="number" placeholder="Stock Qty" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
              <input required placeholder="Tagline" value={newProduct.tagline} onChange={(e) => setNewProduct({ ...newProduct, tagline: e.target.value })} className="sm:col-span-2 lg:col-span-3 rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
              <textarea required rows={2} placeholder="Description" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} className="sm:col-span-2 lg:col-span-3 rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
              <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                <input placeholder="Image URL (or upload)" value={newProduct.imageUrl} onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })} className="flex-1 min-w-[200px] rounded-xl border border-white/15 bg-black/40 px-4 py-2 text-xs text-white" />
                <label className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:border-[#C8FF2E] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingImage ? "Uploading..." : "Upload Image"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUploadImage(f, "new"); }} />
                </label>
              </div>
              <button type="submit" disabled={saving} className="inline-flex items-center justify-center rounded-full bg-[#C8FF2E] py-2.5 font-heading text-xs font-extrabold text-[#070A05] cursor-pointer">
                {saving ? "Saving..." : "Save Product"}
              </button>
            </form>
          )}

          {/* Product rows */}
          <div className="grid gap-4">
            {data.products.map((product) => (
              <div key={product.id} className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-[#0D0E15] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <span className="h-14 w-10 shrink-0 rounded-xl border border-white/20" style={{ background: `linear-gradient(155deg, ${product.theme.primary}, ${product.theme.secondary})` }} />
                  <div>
                    <p className="font-heading text-base font-bold text-white">{product.name}</p>
                    <p className="text-xs text-white/50">{product.category} · {product.caffeineMg}mg · /{product.slug}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full bg-white/5 px-3 py-1.5 text-xs font-bold text-white">{formatInr(product.priceInr)}</span>
                  <span className="rounded-full bg-white/5 px-3 py-1.5 text-xs text-white/80">Stock: <strong>{product.stock}</strong></span>
                  <button onClick={() => handleQuickPatch(product.id, { isActive: !product.isActive })} className={`rounded-full px-3 py-1.5 text-[11px] font-heading font-bold uppercase cursor-pointer ${product.isActive ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-white/50"}`}>
                    {product.isActive ? "Available" : "Hidden"}
                  </button>
                  <button onClick={() => setEditing(product)} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/75 hover:border-[#C8FF2E] hover:text-[#C8FF2E] cursor-pointer" aria-label={`Edit ${product.name}`}>
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDeleteProduct(product.id, product.name)} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/50 hover:border-rose-400/50 hover:text-rose-400 cursor-pointer" aria-label={`Delete ${product.name}`}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Orders Management (Search + Filter) */}
      {tab === "orders" && (
        <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-2xl font-extrabold text-white">Orders</h2>
            <div className="flex flex-wrap gap-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                <input value={orderQuery} onChange={(e) => setOrderQuery(e.target.value)} placeholder="Search order #, name, email..." className="rounded-full border border-white/15 bg-black/40 pl-9 pr-4 py-2 text-xs text-white focus:border-[#C8FF2E] focus:outline-none" />
              </div>
              <select value={orderFilter} onChange={(e) => setOrderFilter(e.target.value)} className="rounded-full border border-white/15 bg-black/40 px-4 py-2 text-xs text-white focus:border-[#C8FF2E] focus:outline-none">
                <option value="all">All Statuses</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>{s.replace("_", " ")}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <p className="py-8 text-center text-sm text-white/50">No matching orders found.</p>
            ) : (
              filteredOrders.map((ord) => (
                <div key={ord.id} className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/35 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-heading text-base font-bold text-white">{ord.orderNumber}</span>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] uppercase text-white/75">
                        {ord.paymentProvider} · {ord.paymentStatus.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-white/65">
                      {ord.customerName} ({ord.customerEmail}) · {formatInr(ord.totalInr)}
                    </p>
                    {ord.razorpayPaymentId && (
                      <p className="mt-0.5 text-[10px] text-white/40">
                        Payment ID: {ord.razorpayPaymentId}
                      </p>
                    )}
                  </div>
                  <select
                    value={ord.status}
                    onChange={(e) => handleOrderStatus(ord.id, e.target.value as OrderStatus)}
                    className="rounded-full border border-white/20 bg-black/60 px-4 py-2 text-xs font-heading font-bold uppercase text-[#C8FF2E] focus:border-[#C8FF2E] focus:outline-none"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{s.replace("_", " ")}</option>
                    ))}
                  </select>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Shipments Monitoring */}
      {tab === "shipments" && (
        <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-white">
                Shipments &amp; Delivery Tracking
              </h2>
              <p className="mt-1 text-xs text-white/50">
                {shipmentsMode === "schema_pending"
                  ? "Run supabase/migrations/20261221_shipments.sql to persist live shipment records."
                  : "Overview of Shiprocket AWB assignments, courier status, and delayed shipments."}
              </p>
            </div>
            <Link
              href="/track/demo-preview"
              className="inline-flex items-center gap-2 rounded-full border border-[#C8FF2E]/40 bg-[#C8FF2E]/10 px-4 py-2 font-heading text-xs font-bold text-[#C8FF2E] hover:bg-[#C8FF2E] hover:text-[#070A05] transition"
            >
              <MapPin className="h-3.5 w-3.5" /> Preview Tracking Map
            </Link>
          </div>

          {shipmentsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-[#C8FF2E]" />
            </div>
          ) : shipments.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-black/30 p-8 text-center text-sm text-white/55">
              No shipments recorded yet. Real shipments appear here once booked via Shiprocket.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 text-xs uppercase text-white/45">
                  <tr>
                    <th className="py-3 pr-4">Order ID</th>
                    <th className="py-3 pr-4">Courier</th>
                    <th className="py-3 pr-4">AWB #</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Latest Location</th>
                    <th className="py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {shipments.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3.5 pr-4 font-mono text-xs text-white">
                        {s.orderId}
                        {s.isDemo && (
                          <span className="ml-2 rounded-full bg-amber-400/15 px-2 py-0.5 text-[9px] font-heading font-bold uppercase text-amber-300">
                            Demo
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 text-white/80">
                        {s.courierName || "Pending"}
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-xs text-white/70">
                        {s.awbNumber || "—"}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-heading font-bold uppercase ${
                            s.isDelayed || s.status === "delayed"
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-[#C8FF2E]/15 text-[#C8FF2E]"
                          }`}
                        >
                          {s.statusLabel || s.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-white/60">
                        {s.latestLocation || "Awaiting scan"}
                      </td>
                      <td className="py-3.5">
                        <Link
                          href={`/track/${s.orderId}`}
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-white hover:border-[#C8FF2E] hover:text-[#C8FF2E] transition"
                        >
                          Track
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Rewards Management */}
      {tab === "rewards" && <AdminRewardsTab />}

      {/* Customers */}
      {tab === "customers" && (
        <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6">
          <h2 className="font-display text-2xl font-extrabold text-white">Customers</h2>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 text-xs uppercase text-white/45">
                <tr>
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3 pr-4">Orders</th>
                  <th className="py-3 pr-4">Recent</th>
                  <th className="py-3">Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {data.customers.map((c) => (
                  <tr key={c.email}>
                    <td className="py-3.5 pr-4 font-semibold text-white">{c.name}</td>
                    <td className="py-3.5 pr-4 text-white/65">{c.email}</td>
                    <td className="py-3.5 pr-4 text-xs uppercase text-white/60">{c.role || "customer"}</td>
                    <td className="py-3.5 pr-4 text-white">{c.ordersCount}</td>
                    <td className="py-3.5 pr-4 text-xs text-white/50">{c.recentOrders?.join(", ") || "—"}</td>
                    <td className="py-3.5 font-heading font-bold text-[#C8FF2E]">{formatInr(c.totalSpentInr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {editing && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form onSubmit={handleSaveEdit} className="w-full max-w-lg space-y-4 rounded-[32px] border border-white/15 bg-[#0D0E15] p-7">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-extrabold text-white">Edit Product</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-white/50 hover:text-white cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Product Name" className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
            <input required value={editing.tagline} onChange={(e) => setEditing({ ...editing, tagline: e.target.value })} placeholder="Tagline" className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
            <textarea required rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="Description" className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
            <div className="grid grid-cols-2 gap-3">
              <input required type="number" value={editing.priceInr} onChange={(e) => setEditing({ ...editing, priceInr: Number(e.target.value) })} placeholder="Price INR" className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
              <input required type="number" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })} placeholder="Stock Qty" className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white" />
            </div>
            <div className="flex items-center gap-2">
              <input value={editing.imageUrl ?? ""} onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })} placeholder="Image URL" className="flex-1 rounded-xl border border-white/15 bg-black/40 px-4 py-2 text-xs text-white" />
              <label className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-2 text-xs text-white cursor-pointer">
                <Upload className="h-3.5 w-3.5" /> Upload
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUploadImage(f, "edit"); }} />
              </label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-white/20 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer">Cancel</button>
              <button type="submit" disabled={saving} className="rounded-full bg-[#C8FF2E] px-6 py-2.5 font-heading text-xs font-extrabold text-[#070A05] cursor-pointer">
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
