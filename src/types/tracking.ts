export type ShipmentStatus =
  | "order_confirmed"
  | "order_processed"
  | "packed"
  | "shipped"
  | "picked_up"
  | "in_transit"
  | "reached_destination_hub"
  | "out_for_delivery"
  | "delivered"
  | "delayed"
  | "cancelled"
  | "returned"
  | "undelivered";

export interface TrackingCoordinate {
  lat: number;
  lng: number;
  label: string;
  city?: string;
}

export interface TrackingEvent {
  id: string;
  status: string;
  activity: string;
  location: string;
  timestamp: string;
  source: "gps" | "hub_scan";
  lat?: number | null;
  lng?: number | null;
}

export interface ShipmentRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  userId?: string | null;
  shiprocketOrderId?: string | null;
  shipmentId?: string | null;
  awbNumber?: string | null;
  courierName?: string | null;
  courierLogoUrl?: string | null;
  status: ShipmentStatus;
  statusLabel: string;
  estimatedDelivery?: string | null;
  latestLocation?: string | null;
  locationSource: "gps" | "hub_scan";
  latestCoords?: TrackingCoordinate | null;
  pickupCoords?: TrackingCoordinate | null;
  destinationCoords?: TrackingCoordinate | null;
  transitCoords?: TrackingCoordinate[];
  events: TrackingEvent[];
  isDelayed?: boolean;
  exceptionMessage?: string | null;
  isDemo: boolean;
  lastTrackedAt?: string | null;
}
