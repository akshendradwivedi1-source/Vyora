"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Check,
  Clock,
  Copy,
  Loader2,
  MapPin,
  Navigation,
  Package,
  Radar,
  RefreshCw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { GoogleTrackingMap } from "./GoogleTrackingMap";
import { ShipmentTimeline } from "./ShipmentTimeline";
import type { ShipmentRecord } from "@/types/tracking";

interface TrackOrderClientProps {
  orderId: string;
}

export function TrackOrderClient({ orderId }: TrackOrderClientProps) {
  const [shipment, setShipment] = useState<ShipmentRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [shiprocketConfigured, setShiprocketConfigured] = useState(false);

  const loadTracking = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) setRefreshing(true);
      else setLoading(true);
      setError("");

      try {
        const res = await fetch(`/api/tracking/${encodeURIComponent(orderId)}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Unable to load shipment tracking details.");
          setShipment(null);
          return;
        }
        setShipment(data.shipment as ShipmentRecord);
        setShiprocketConfigured(Boolean(data.shiprocketConfigured));
      } catch {
        setError("Network error while fetching tracking updates.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [orderId]
  );

  useEffect(() => {
    loadTracking(false);
  }, [loadTracking]);

  const handleCopyAwb = async () => {
    if (!shipment?.awbNumber) return;
    try {
      await navigator.clipboard.writeText(shipment.awbNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in some headless contexts
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-center px-4 py-24 text-white/60">
          <Loader2 className="h-8 w-8 animate-spin text-[#C8FF2E]" />
          <p className="mt-4 font-heading text-xs font-bold uppercase tracking-[0.22em]">
            Loading Shipment Telemetry...
          </p>
        </div>
      </div>
    );
  }

  if (error || !shipment) {
    return (
      <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
        <div className="mx-auto max-w-xl px-4">
          <div className="rounded-[32px] border border-rose-500/30 bg-[#0D0E15] p-10 text-center">
            <AlertTriangle className="mx-auto h-10 w-10 text-rose-400" />
            <h1 className="mt-4 font-display text-3xl font-extrabold text-white">
              Tracking Unavailable
            </h1>
            <p className="mt-2 text-sm text-white/65">
              {error || "We could not locate tracking information for this order."}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/track"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 font-heading text-xs font-bold text-white hover:border-white transition"
              >
                <ArrowLeft className="h-4 w-4" /> Back to Tracker
              </Link>
              <Link
                href="/auth/login?next=/account"
                className="inline-flex items-center gap-2 rounded-full bg-[#C8FF2E] px-6 py-3 font-heading text-xs font-extrabold text-[#070A05] hover:bg-white transition"
              >
                Sign In to Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const formattedEta = shipment.estimatedDelivery
    ? new Date(shipment.estimatedDelivery).toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Pending courier confirmation";

  const formattedLastUpdate = shipment.lastTrackedAt
    ? new Date(shipment.lastTrackedAt).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "No scan yet";

  return (
    <div className="min-h-screen bg-[#07070B] pt-28 pb-24 sm:pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/track"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:border-[#C8FF2E] hover:text-[#C8FF2E] transition"
              aria-label="Back to Track Orders"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <p className="font-heading text-[11px] font-bold uppercase tracking-[0.24em] text-[#C8FF2E]">
                Shipment Tracking
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                Order {shipment.orderNumber}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => loadTracking(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 font-heading text-xs font-bold text-white hover:border-[#C8FF2E] hover:text-[#C8FF2E] transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh Tracking
          </button>
        </div>

        {/* Clearly labelled demo banner when previewing locally */}
        {shipment.isDemo && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-400/10 px-5 py-4 text-xs text-amber-100"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div className="space-y-0.5">
              <p className="font-heading font-bold uppercase tracking-[0.18em] text-amber-200">
                Demo Shipment Preview — Not a Live Shipment
              </p>
              <p className="text-amber-100/80">
                Showing sample Mumbai → Ahmedabad courier hub scans for local preview only. Real shipments use Shiprocket AWB tracking and verified webhook updates.
                {!shiprocketConfigured ? " Configure Shiprocket credentials on the server to pull live courier scans." : ""}
              </p>
            </div>
          </motion.div>
        )}

        {/* Courier summary cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-5">
            <div className="flex items-center justify-between text-white/50">
              <span className="text-[10px] font-heading font-bold uppercase tracking-[0.2em]">
                Courier Partner
              </span>
              <Truck className="h-4 w-4 text-[#C8FF2E]" />
            </div>
            <div className="mt-3 flex items-center gap-3">
              {shipment.courierLogoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={shipment.courierLogoUrl}
                  alt={shipment.courierName || "Courier logo"}
                  className="h-8 w-8 rounded-lg object-contain bg-white p-1"
                />
              ) : null}
              <p className="font-heading text-base font-extrabold text-white truncate">
                {shipment.courierName || "Not Assigned Yet"}
              </p>
            </div>
            {shipment.shipmentId && (
              <p className="mt-1 text-[11px] text-white/45 font-mono">
                Shipment ID: {shipment.shipmentId}
              </p>
            )}
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-5">
            <div className="flex items-center justify-between text-white/50">
              <span className="text-[10px] font-heading font-bold uppercase tracking-[0.2em]">
                AWB Tracking #
              </span>
              <Package className="h-4 w-4 text-[#00E5FF]" />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <p className="font-mono text-sm font-bold text-white truncate">
                {shipment.awbNumber || "Pending Dispatch"}
              </p>
              {shipment.awbNumber && (
                <button
                  type="button"
                  onClick={handleCopyAwb}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-heading font-bold text-white/80 hover:border-[#C8FF2E] hover:text-[#C8FF2E] transition cursor-pointer"
                  aria-label="Copy AWB number"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[#C8FF2E]" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Copy
                    </>
                  )}
                </button>
              )}
            </div>
            <p className="mt-1 text-[11px] text-white/45">
              Status: <span className="text-[#C8FF2E] font-semibold">{shipment.statusLabel}</span>
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-5">
            <div className="flex items-center justify-between text-white/50">
              <span className="text-[10px] font-heading font-bold uppercase tracking-[0.2em]">
                Estimated Delivery
              </span>
              <CalendarClock className="h-4 w-4 text-[#FF2E88]" />
            </div>
            <p className="mt-3 font-heading text-base font-extrabold text-white">
              {formattedEta}
            </p>
            <p className="mt-1 text-[11px] text-white/45 flex items-center gap-1">
              <Clock className="h-3 w-3" /> Updated {formattedLastUpdate}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#0D0E15] p-5">
            <div className="flex items-center justify-between text-white/50">
              <span className="text-[10px] font-heading font-bold uppercase tracking-[0.2em]">
                Location Source
              </span>
              {shipment.locationSource === "gps" ? (
                <Radar className="h-4 w-4 text-[#C8FF2E]" />
              ) : (
                <Navigation className="h-4 w-4 text-[#00E5FF]" />
              )}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-heading font-bold uppercase tracking-wider ${
                  shipment.locationSource === "gps"
                    ? "bg-[#C8FF2E]/15 text-[#C8FF2E]"
                    : "bg-[#00E5FF]/15 text-[#00E5FF]"
                }`}
              >
                {shipment.locationSource === "gps"
                  ? "Verified Live GPS"
                  : "Courier Hub Scan"}
              </span>
            </div>
            <p className="mt-2 truncate text-xs text-white/70">
              {shipment.latestLocation || "Awaiting courier scan"}
            </p>
          </div>
        </div>

        {/* Main 2-column Map + Timeline */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <GoogleTrackingMap shipment={shipment} />

            {/* Recorded Scan History */}
            <div className="rounded-[28px] border border-white/10 bg-[#0D0E15] p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-lg font-bold text-white">
                  Scan Event History
                </h2>
                <span className="inline-flex items-center gap-1 text-[11px] text-white/45">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C8FF2E]" />
                  {shipment.events.length} event(s)
                </span>
              </div>

              {shipment.events.length === 0 ? (
                <p className="mt-4 text-sm text-white/50">
                  No courier scan events recorded yet.
                </p>
              ) : (
                <div className="mt-5 divide-y divide-white/10">
                  {shipment.events.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex flex-col gap-1.5 py-3.5 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white">{ev.activity}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-white/55">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-[#C8FF2E]" />
                            {ev.location}
                          </span>
                          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-heading font-bold uppercase tracking-wider text-white/70">
                            {ev.source === "gps" ? "GPS" : "Hub Scan"}
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 text-[11px] text-white/45">
                        {new Date(ev.timestamp).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[28px] border border-white/10 bg-[#0D0E15] p-6 sm:p-7">
              <h2 className="font-heading text-lg font-bold text-white">
                Delivery Progress
              </h2>
              <p className="mt-1 text-xs text-white/50">
                Milestones reflect verified courier status updates.
              </p>
              <div className="mt-6">
                <ShipmentTimeline shipment={shipment} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
