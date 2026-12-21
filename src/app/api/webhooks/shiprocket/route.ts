import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { mapShiprocketStatus } from "@/lib/shipping/shiprocket";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const webhookSchema = z.object({
  awb: z.string().min(1).optional(),
  awb_code: z.string().min(1).optional(),
  order_id: z.union([z.string(), z.number()]).optional(),
  current_status: z.string().optional(),
  courier_name: z.string().optional(),
  etd: z.string().optional(),
  scans: z
    .array(
      z.object({
        date: z.string().optional(),
        activity: z.string().optional(),
        location: z.string().optional(),
        status: z.string().optional(),
        lat: z.number().optional(),
        lng: z.number().optional(),
      })
    )
    .optional(),
});

/**
 * POST /api/webhooks/shiprocket
 * Receives verified Shiprocket status updates & persists them securely via service_role.
 * Configure SHIPROCKET_WEBHOOK_SECRET in env & Shiprocket webhook header "x-api-key".
 */
export async function POST(req: NextRequest) {
  const configuredSecret = process.env.SHIPROCKET_WEBHOOK_SECRET?.trim();
  if (configuredSecret) {
    const received = req.headers.get("x-api-key")?.trim();
    if (!received || received !== configuredSecret) {
      return NextResponse.json({ error: "Unauthorized webhook." }, { status: 401 });
    }
  }

  try {
    const body = await req.json();
    const parsed = webhookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
    }

    const awb = parsed.data.awb || parsed.data.awb_code;
    if (!awb) {
      return NextResponse.json({ error: "Missing AWB number." }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const rawStatus = parsed.data.current_status || "In Transit";
    const status = mapShiprocketStatus(rawStatus);
    const scans = parsed.data.scans ?? [];
    const latestScan = scans[0];
    const hasGps =
      typeof latestScan?.lat === "number" && typeof latestScan?.lng === "number";

    const { data: updated, error } = await admin
      .from("shipments")
      .update({
        status,
        status_label: rawStatus,
        courier_name: parsed.data.courier_name || undefined,
        estimated_delivery: parsed.data.etd || undefined,
        latest_location: latestScan?.location || undefined,
        location_source: hasGps ? "gps" : "hub_scan",
        ...(hasGps ? { latest_lat: latestScan.lat, latest_lng: latestScan.lng } : {}),
        is_delayed: status === "delayed" || status === "undelivered",
        tracking_events: scans.map((sc, idx) => ({
          id: `wh-${idx}-${sc.date ?? idx}`,
          status: mapShiprocketStatus(sc.status || rawStatus),
          activity: sc.activity || sc.status || rawStatus,
          location: sc.location || "Courier hub",
          timestamp: sc.date || new Date().toISOString(),
          source: typeof sc.lat === "number" && typeof sc.lng === "number" ? "gps" : "hub_scan",
          lat: sc.lat ?? null,
          lng: sc.lng ?? null,
        })),
        last_tracked_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("awb_number", awb)
      .select("order_id")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Keep parent order status synchronized for high-level milestones
    if (updated?.order_id) {
      const orderStatus =
        status === "delivered"
          ? "delivered"
          : status === "cancelled"
          ? "cancelled"
          : status === "in_transit" ||
            status === "shipped" ||
            status === "picked_up" ||
            status === "out_for_delivery" ||
            status === "reached_destination_hub"
          ? "shipped"
          : "processing";
      await admin
        .from("orders")
        .update({ status: orderStatus, updated_at: new Date().toISOString() })
        .eq("id", updated.order_id);
    }

    return NextResponse.json({ ok: true, awb, status });
  } catch {
    return NextResponse.json({ error: "Webhook processing error." }, { status: 500 });
  }
}
