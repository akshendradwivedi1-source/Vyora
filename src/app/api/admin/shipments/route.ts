import { NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { buildDemoPreviewShipment } from "@/lib/shipping/shiprocket";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

/**
 * GET /api/admin/shipments
 * Strictly protected for the exclusive owner account (akshendra.dwivedi1@gmail.com).
 */
export async function GET() {
  const session = await checkServerSession();
  if (!session.isAdmin) {
    return NextResponse.json(
      { error: "Authorized owner admin access required." },
      { status: session.authenticated ? 403 : 401 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ shipments: [buildDemoPreviewShipment()], mode: "demo" });
  }

  const { data, error } = await admin
    .from("shipments")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({
      shipments: [],
      mode: "schema_pending",
      message: "Run supabase/migrations/20261221_shipments.sql to persist shipment records.",
    });
  }

  return NextResponse.json({
    shipments: (data ?? []).map((row) => ({
      id: row.id,
      orderId: row.order_id,
      awbNumber: row.awb_number,
      courierName: row.courier_name,
      status: row.status,
      statusLabel: row.status_label,
      latestLocation: row.latest_location,
      locationSource: row.location_source,
      estimatedDelivery: row.estimated_delivery,
      isDelayed: Boolean(row.is_delayed),
      isDemo: Boolean(row.is_demo),
      lastTrackedAt: row.last_tracked_at,
    })),
    mode: "supabase",
  });
}
