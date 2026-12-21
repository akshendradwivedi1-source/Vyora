import type { ShipmentRecord, ShipmentStatus } from "@/types/tracking";

const SHIPROCKET_BASE = "https://apiv2.shiprocket.in/v1/external";

let cachedToken: { token: string; expiresAt: number } | null = null;

export function isShiprocketConfigured(): boolean {
  return Boolean(
    process.env.SHIPROCKET_EMAIL?.trim() &&
      process.env.SHIPROCKET_PASSWORD?.trim()
  );
}

export function isGoogleMapsConfigured(): boolean {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  return Boolean(key && key.length > 12);
}

async function getShiprocketToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  const res = await fetch(`${SHIPROCKET_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.SHIPROCKET_EMAIL,
      password: process.env.SHIPROCKET_PASSWORD,
    }),
  });

  if (!res.ok) {
    throw new Error(`Shiprocket authentication failed (${res.status}).`);
  }

  const json = (await res.json()) as { token?: string };
  if (!json.token) {
    throw new Error("Shiprocket token missing from auth response.");
  }

  // Cache token safely for 9 days (Shiprocket tokens last ~10 days)
  cachedToken = {
    token: json.token,
    expiresAt: Date.now() + 9 * 24 * 60 * 60 * 1000,
  };
  return json.token;
}

export function mapShiprocketStatus(raw: string): ShipmentStatus {
  const s = (raw || "").toLowerCase();
  if (s.includes("delivered") && !s.includes("undelivered")) return "delivered";
  if (s.includes("out for delivery")) return "out_for_delivery";
  if (s.includes("reached") || s.includes("destination")) return "reached_destination_hub";
  if (s.includes("in transit") || s.includes("transit")) return "in_transit";
  if (s.includes("picked")) return "picked_up";
  if (s.includes("shipped") || s.includes("dispatched")) return "shipped";
  if (s.includes("packed")) return "packed";
  if (s.includes("process")) return "order_processed";
  if (s.includes("cancel")) return "cancelled";
  if (s.includes("return") || s.includes("rto")) return "returned";
  if (s.includes("undelivered") || s.includes("ndr")) return "undelivered";
  if (s.includes("delay")) return "delayed";
  return "order_confirmed";
}

export async function fetchShiprocketTrackingByAwb(awb: string) {
  const token = await getShiprocketToken();
  const res = await fetch(
    `${SHIPROCKET_BASE}/courier/track/awb/${encodeURIComponent(awb)}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(`Shiprocket tracking lookup failed (${res.status}).`);
  }
  return res.json();
}

/**
 * Clearly labelled demo shipment data used strictly for LOCAL PREVIEW
 * when no real Shiprocket AWB exists yet. Never represents a live shipment.
 */
export function buildDemoPreviewShipment(orderId = "demo-preview"): ShipmentRecord {
  return {
    id: `demo-ship-${orderId}`,
    orderId,
    orderNumber: orderId === "demo-preview" ? "VYR-DEMO-2026" : orderId.toUpperCase(),
    shiprocketOrderId: "SR-DEMO-48102",
    shipmentId: "SHP-DEMO-9042",
    awbNumber: "DEMO-AWB-00084219",
    courierName: "Demo Courier Partner (Preview)",
    courierLogoUrl: null,
    status: "in_transit",
    statusLabel: "In Transit (Hub Scan Demo)",
    estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    latestLocation: "Surat Regional Sorting Hub, Gujarat",
    locationSource: "hub_scan",
    pickupCoords: {
      lat: 19.0596,
      lng: 72.8295,
      label: "VYORA Fulfillment Center (Demo Pickup)",
      city: "Bandra West, Mumbai",
    },
    transitCoords: [
      {
        lat: 20.3893,
        lng: 72.9106,
        label: "Vapi Highway Relay Hub (Demo Scan)",
        city: "Vapi, Gujarat",
      },
      {
        lat: 21.1702,
        lng: 72.8311,
        label: "Surat Regional Sorting Hub (Demo Scan)",
        city: "Surat, Gujarat",
      },
    ],
    latestCoords: {
      lat: 21.1702,
      lng: 72.8311,
      label: "Latest Courier Hub Scan (Demo)",
      city: "Surat, Gujarat",
    },
    destinationCoords: {
      lat: 23.0225,
      lng: 72.5714,
      label: "Customer Delivery Destination (Demo)",
      city: "Ahmedabad, Gujarat",
    },
    events: [
      {
        id: "ev-6",
        status: "in_transit",
        activity: "Scanned at Surat Regional Sorting Hub — awaiting line-haul dispatch",
        location: "Surat, Gujarat",
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        source: "hub_scan",
        lat: 21.1702,
        lng: 72.8311,
      },
      {
        id: "ev-5",
        status: "in_transit",
        activity: "Departed Vapi Highway Relay Hub",
        location: "Vapi, Gujarat",
        timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        source: "hub_scan",
        lat: 20.3893,
        lng: 72.9106,
      },
      {
        id: "ev-4",
        status: "picked_up",
        activity: "Shipment picked up from VYORA Fulfillment Center",
        location: "Mumbai, Maharashtra",
        timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
        source: "hub_scan",
        lat: 19.0596,
        lng: 72.8295,
      },
      {
        id: "ev-3",
        status: "packed",
        activity: "Chilled pulp-tray case packed & AWB manifest generated",
        location: "Mumbai, Maharashtra",
        timestamp: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(),
        source: "hub_scan",
      },
      {
        id: "ev-2",
        status: "order_processed",
        activity: "Quality check passed & assigned to courier partner",
        location: "Mumbai, Maharashtra",
        timestamp: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(),
        source: "hub_scan",
      },
      {
        id: "ev-1",
        status: "order_confirmed",
        activity: "Order confirmed & payment verified",
        location: "Online",
        timestamp: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString(),
        source: "hub_scan",
      },
    ],
    isDelayed: false,
    exceptionMessage: null,
    isDemo: true,
    lastTrackedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  };
}
