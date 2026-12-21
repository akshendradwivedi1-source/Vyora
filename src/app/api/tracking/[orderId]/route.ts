import { NextRequest, NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { isSupabaseConfigured } from "@/lib/config";
import {
  buildDemoPreviewShipment,
  fetchShiprocketTrackingByAwb,
  isShiprocketConfigured,
  mapShiprocketStatus,
} from "@/lib/shipping/shiprocket";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import type { ShipmentRecord, TrackingEvent } from "@/types/tracking";

function mapRowToShipment(row: Record<string, unknown>, orderNumber = ""): ShipmentRecord {
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    orderNumber: orderNumber || String(row.order_id),
    userId: row.user_id ? String(row.user_id) : null,
    shiprocketOrderId: row.shiprocket_order_id ? String(row.shiprocket_order_id) : null,
    shipmentId: row.shipment_id ? String(row.shipment_id) : null,
    awbNumber: row.awb_number ? String(row.awb_number) : null,
    courierName: row.courier_name ? String(row.courier_name) : null,
    courierLogoUrl: row.courier_logo_url ? String(row.courier_logo_url) : null,
    status: (row.status as ShipmentRecord["status"]) ?? "order_confirmed",
    statusLabel: String(row.status_label ?? "Order Confirmed"),
    estimatedDelivery: row.estimated_delivery ? String(row.estimated_delivery) : null,
    latestLocation: row.latest_location ? String(row.latest_location) : null,
    locationSource: row.location_source === "gps" ? "gps" : "hub_scan",
    pickupCoords:
      typeof row.pickup_lat === "number" && typeof row.pickup_lng === "number"
        ? {
            lat: row.pickup_lat,
            lng: row.pickup_lng,
            label: String(row.pickup_label ?? "Pickup Location"),
          }
        : null,
    latestCoords:
      typeof row.latest_lat === "number" && typeof row.latest_lng === "number"
        ? {
            lat: row.latest_lat,
            lng: row.latest_lng,
            label: String(row.latest_location ?? "Latest Verified Location"),
          }
        : null,
    destinationCoords:
      typeof row.destination_lat === "number" && typeof row.destination_lng === "number"
        ? {
            lat: row.destination_lat,
            lng: row.destination_lng,
            label: String(row.destination_label ?? "Delivery Destination"),
          }
        : null,
    transitCoords: Array.isArray(row.transit_coords)
      ? (row.transit_coords as ShipmentRecord["transitCoords"])
      : [],
    events: Array.isArray(row.tracking_events)
      ? (row.tracking_events as TrackingEvent[])
      : [],
    isDelayed: Boolean(row.is_delayed),
    exceptionMessage: row.exception_message ? String(row.exception_message) : null,
    isDemo: Boolean(row.is_demo),
    lastTrackedAt: row.last_tracked_at ? String(row.last_tracked_at) : null,
  };
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await context.params;

  // Dedicated local preview route (clearly labelled demo data)
  if (orderId === "demo-preview" || orderId.startsWith("demo-")) {
    return NextResponse.json({
      shipment: buildDemoPreviewShipment(orderId),
      mode: "demo_preview",
      mapsConfigured: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()),
      shiprocketConfigured: isShiprocketConfigured(),
    });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      shipment: buildDemoPreviewShipment(orderId),
      mode: "demo_preview",
      mapsConfigured: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()),
      shiprocketConfigured: false,
    });
  }

  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json(
      { error: "Please sign in to track your order." },
      { status: 401 }
    );
  }

  const client = session.isAdmin
    ? createSupabaseAdminClient()
    : await createSupabaseServerClient();

  if (!client) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  // Verify order ownership strictly server-side
  const { data: order, error: ordErr } = await client
    .from("orders")
    .select("id, order_number, user_id, status, created_at, shipping_address")
    .eq("id", orderId)
    .maybeSingle();

  if (ordErr || !order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (!session.isAdmin && order.user_id !== session.userId) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  // Load persisted shipment record if shipments table has been created
  const { data: shipRow, error: shipErr } = await client
    .from("shipments")
    .select("*")
    .eq("order_id", order.id)
    .maybeSingle();

  if (shipErr || !shipRow) {
    // Honest pre-dispatch tracking state derived from the REAL order record
    const fallback: ShipmentRecord = {
      id: `pending-${order.id}`,
      orderId: order.id,
      orderNumber: order.order_number,
      userId: order.user_id,
      courierName: null,
      awbNumber: null,
      status: mapShiprocketStatus(order.status),
      statusLabel:
        order.status === "delivered"
          ? "Delivered"
          : order.status === "shipped"
          ? "Shipped"
          : "Preparing Shipment",
      locationSource: "hub_scan",
      latestLocation: "Awaiting courier scan update",
      events: [
        {
          id: `ord-${order.id}`,
          status: "order_confirmed",
          activity: `Order ${order.order_number} recorded (${order.status})`,
          location: String(
            (order.shipping_address as { city?: string } | null)?.city ?? "India"
          ),
          timestamp: order.created_at,
          source: "hub_scan",
        },
      ],
      isDemo: false,
      lastTrackedAt: order.created_at,
    };
    return NextResponse.json({
      shipment: fallback,
      mode: "order_status_only",
      mapsConfigured: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()),
      shiprocketConfigured: isShiprocketConfigured(),
    });
  }

  let shipment = mapRowToShipment(
    shipRow as Record<string, unknown>,
    order.order_number
  );

  // If Shiprocket is configured and shipment has a real AWB, refresh tracking live
  if (isShiprocketConfigured() && shipment.awbNumber && !shipment.isDemo) {
    try {
      const srData = (await fetchShiprocketTrackingByAwb(shipment.awbNumber)) as {
        tracking_data?: {
          shipment_track?: Array<{
            courier_name?: string;
            current_status?: string;
            edd?: string;
            destination?: string;
          }>;
          shipment_track_activities?: Array<{
            date?: string;
            status?: string;
            activity?: string;
            location?: string;
            sr_status_label?: string;
          }>;
        };
      };
      const track = srData?.tracking_data?.shipment_track?.[0];
      const activities = srData?.tracking_data?.shipment_track_activities ?? [];
      if (track) {
        shipment = {
          ...shipment,
          courierName: track.courier_name || shipment.courierName,
          status: mapShiprocketStatus(track.current_status || shipment.statusLabel),
          statusLabel: track.current_status || shipment.statusLabel,
          estimatedDelivery: track.edd || shipment.estimatedDelivery,
          latestLocation: activities[0]?.location || shipment.latestLocation,
          lastTrackedAt: activities[0]?.date || new Date().toISOString(),
          events:
            activities.length > 0
              ? activities.map((act, idx) => ({
                  id: `sr-${idx}-${act.date ?? idx}`,
                  status: mapShiprocketStatus(act.status || act.sr_status_label || ""),
                  activity: act.activity || act.status || "Courier scan update",
                  location: act.location || "Courier hub",
                  timestamp: act.date || new Date().toISOString(),
                  source: "hub_scan" as const,
                }))
              : shipment.events,
        };
      }
    } catch {
      // Keep last verified Supabase record cleanly
    }
  }

  return NextResponse.json({
    shipment,
    mode: "supabase",
    mapsConfigured: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()),
    shiprocketConfigured: isShiprocketConfigured(),
  });
}
