import React from "react";
import { TrackOrderClient } from "@/components/tracking/TrackOrderClient";

export default async function TrackOrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return <TrackOrderClient orderId={orderId} />;
}
