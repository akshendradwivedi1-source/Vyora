"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, MapPin, Navigation, Radar } from "lucide-react";
import type { ShipmentRecord } from "@/types/tracking";

interface GoogleTrackingMapProps {
  shipment: ShipmentRecord;
}

declare global {
  interface Window {
    google?: {
      maps: {
        Map: new (el: HTMLElement, opts: Record<string, unknown>) => {
          fitBounds: (bounds: unknown, padding?: number) => void;
        };
        LatLngBounds: new () => {
          extend: (pos: { lat: number; lng: number }) => void;
        };
        Marker: new (opts: Record<string, unknown>) => {
          addListener: (event: string, cb: () => void) => void;
        };
        InfoWindow: new (opts: { content: string }) => {
          open: (map: unknown, marker: unknown) => void;
        };
        Polyline: new (opts: Record<string, unknown>) => unknown;
        SymbolPath: { CIRCLE: unknown };
      };
    };
    __vyoraGmapsLoading?: Promise<boolean>;
  }
}

function loadGoogleMapsScript(apiKey: string): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.google?.maps) return Promise.resolve(true);
  if (window.__vyoraGmapsLoading) return window.__vyoraGmapsLoading;

  window.__vyoraGmapsLoading = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&v=weekly`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(Boolean(window.google?.maps));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
  return window.__vyoraGmapsLoading;
}

const DARK_MAP_STYLES = [
  { elementType: "geometry", stylers: [{ color: "#0b0d14" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0b0d14" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#94a3b8" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#1d2233" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#2c344d" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#05070c" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
];

export function GoogleTrackingMap({ shipment }: GoogleTrackingMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() || "";
  const [mapReady, setMapReady] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!apiKey || !mapContainerRef.current) return;
    let active = true;

    loadGoogleMapsScript(apiKey).then((ok) => {
      if (!active || !mapContainerRef.current) return;
      if (!ok || !window.google?.maps) {
        setLoadError(true);
        return;
      }

      const gmaps = window.google.maps;
      const center = shipment.latestCoords ||
        shipment.pickupCoords ||
        shipment.destinationCoords || { lat: 20.5937, lng: 78.9629 };

      const map = new gmaps.Map(mapContainerRef.current, {
        center: { lat: center.lat, lng: center.lng },
        zoom: 6,
        styles: DARK_MAP_STYLES,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
        zoomControl: true,
      });

      const bounds = new gmaps.LatLngBounds();
      const routePoints: { lat: number; lng: number }[] = [];

      const addPin = (
        pos: { lat: number; lng: number; label: string; city?: string },
        color: string,
        scale: number,
        badge: string
      ) => {
        bounds.extend({ lat: pos.lat, lng: pos.lng });
        const marker = new gmaps.Marker({
          position: { lat: pos.lat, lng: pos.lng },
          map,
          title: pos.label,
          icon: {
            path: gmaps.SymbolPath.CIRCLE,
            scale,
            fillColor: color,
            fillOpacity: 1,
            strokeColor: "#07070B",
            strokeWeight: 2.5,
          },
        });
        const info = new gmaps.InfoWindow({
          content: `<div style="color:#07070B;font-family:Inter,sans-serif;padding:4px 6px;">
            <strong style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;">${badge}</strong>
            <div style="font-size:13px;font-weight:700;margin-top:2px;">${pos.label}</div>
            ${pos.city ? `<div style="font-size:11px;color:#475569;">${pos.city}</div>` : ""}
          </div>`,
        });
        marker.addListener("click", () => info.open(map, marker));
      };

      if (shipment.pickupCoords) {
        addPin(shipment.pickupCoords, "#00E5FF", 9, "Pickup Center");
        routePoints.push({
          lat: shipment.pickupCoords.lat,
          lng: shipment.pickupCoords.lng,
        });
      }

      (shipment.transitCoords ?? []).forEach((t, idx) => {
        addPin(t, "#94A3B8", 7, `Transit Hub #${idx + 1}`);
        routePoints.push({ lat: t.lat, lng: t.lng });
      });

      if (shipment.latestCoords) {
        addPin(
          shipment.latestCoords,
          "#C8FF2E",
          11,
          shipment.locationSource === "gps" ? "Live GPS" : "Latest Courier Scan"
        );
      }

      if (shipment.destinationCoords) {
        addPin(shipment.destinationCoords, "#FF2E88", 10, "Delivery Destination");
        routePoints.push({
          lat: shipment.destinationCoords.lat,
          lng: shipment.destinationCoords.lng,
        });
      }

      if (routePoints.length >= 2) {
        new gmaps.Polyline({
          path: routePoints,
          geodesic: true,
          strokeColor: "#C8FF2E",
          strokeOpacity: 0.85,
          strokeWeight: 3,
          map,
        });
        map.fitBounds(bounds, 64);
      }

      setMapReady(true);
    });

    return () => {
      active = false;
    };
  }, [apiKey, shipment]);

  // Honest fallback when Google Maps API key is not configured in .env.local
  if (!apiKey || loadError) {
    const waypoints = [
      shipment.pickupCoords && { ...shipment.pickupCoords, role: "Pickup", color: "#00E5FF" },
      ...(shipment.transitCoords ?? []).map((t) => ({
        ...t,
        role: "Transit Scan",
        color: "#94A3B8",
      })),
      shipment.destinationCoords && {
        ...shipment.destinationCoords,
        role: "Destination",
        color: "#FF2E88",
      },
    ].filter(Boolean) as Array<{
      lat: number;
      lng: number;
      label: string;
      city?: string;
      role: string;
      color: string;
    }>;

    return (
      <div className="relative flex min-h-[380px] sm:min-h-[440px] w-full flex-col justify-between overflow-hidden rounded-[28px] border border-white/15 bg-[#090B11] p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#C8FF2E]/10 blur-3xl" />

        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-base font-bold text-white">
                {loadError
                  ? "Google Maps failed to load"
                  : "Google Maps API key required for live road map"}
              </h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-white/60">
                Add <code className="text-[#C8FF2E]">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> to{" "}
                <code>.env.local</code> to render the interactive Google Maps JavaScript API with real streets, zoom, pan, and clickable markers. No fictional map image is shown.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-[10px] font-heading font-bold uppercase tracking-[0.18em] text-white/75">
            {shipment.locationSource === "gps" ? (
              <>
                <Radar className="h-3 w-3 text-[#C8FF2E]" /> Live GPS
              </>
            ) : (
              <>
                <Navigation className="h-3 w-3 text-[#00E5FF]" /> Hub Scan Data
              </>
            )}
          </span>
        </div>

        {/* Recorded Coordinate Checkpoints */}
        <div className="relative z-10 mt-6 grid gap-3 sm:grid-cols-2">
          {waypoints.map((wp, idx) => (
            <div
              key={`${wp.role}-${idx}`}
              className="rounded-2xl border border-white/10 bg-black/40 p-4"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: wp.color }}
                />
                <span className="text-[10px] font-heading font-bold uppercase tracking-[0.18em] text-white/55">
                  {wp.role}
                </span>
              </div>
              <p className="mt-1.5 font-heading text-sm font-bold text-white">
                {wp.city || wp.label}
              </p>
              <p className="mt-0.5 text-[11px] font-mono text-white/45">
                {wp.lat.toFixed(4)}° N, {wp.lng.toFixed(4)}° E
              </p>
            </div>
          ))}
        </div>

        <div className="relative z-10 mt-5 flex flex-wrap items-center gap-3 text-[11px] text-white/50">
          <MapPin className="h-3.5 w-3.5 text-[#C8FF2E]" />
          <span>
            Latest recorded location:{" "}
            <strong className="text-white">
              {shipment.latestLocation || "Awaiting courier scan"}
            </strong>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-white/15 bg-[#090B11]">
      <div
        ref={mapContainerRef}
        className="h-[400px] w-full sm:h-[480px]"
        aria-label="Interactive Google Maps shipment tracker"
      />
      {!mapReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#090B11]/90 text-xs font-heading font-semibold uppercase tracking-[0.2em] text-white/60">
          Loading Google Maps...
        </div>
      )}
      <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-2">
        <span className="rounded-full glass-panel px-3 py-1 text-[10px] font-heading font-bold uppercase tracking-[0.16em] text-[#00E5FF]">
          ● Pickup
        </span>
        <span className="rounded-full glass-panel px-3 py-1 text-[10px] font-heading font-bold uppercase tracking-[0.16em] text-[#C8FF2E]">
          ● {shipment.locationSource === "gps" ? "Live GPS" : "Latest Scan"}
        </span>
        <span className="rounded-full glass-panel px-3 py-1 text-[10px] font-heading font-bold uppercase tracking-[0.16em] text-[#FF2E88]">
          ● Destination
        </span>
      </div>
    </div>
  );
}
