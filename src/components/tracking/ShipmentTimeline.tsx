"use client";

import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Check, MapPin, PackageCheck, Truck } from "lucide-react";
import type { ShipmentRecord, ShipmentStatus } from "@/types/tracking";

const STANDARD_STEPS: { id: ShipmentStatus; label: string }[] = [
  { id: "order_confirmed", label: "Order Confirmed" },
  { id: "order_processed", label: "Order Processed" },
  { id: "packed", label: "Packed" },
  { id: "shipped", label: "Shipped" },
  { id: "picked_up", label: "Picked Up" },
  { id: "in_transit", label: "In Transit" },
  { id: "reached_destination_hub", label: "Reached Destination Hub" },
  { id: "out_for_delivery", label: "Out for Delivery" },
  { id: "delivered", label: "Delivered" },
];

export function ShipmentTimeline({ shipment }: { shipment: ShipmentRecord }) {
  const isException =
    shipment.status === "cancelled" ||
    shipment.status === "returned" ||
    shipment.status === "undelivered" ||
    shipment.status === "delayed" ||
    shipment.isDelayed;

  const activeIdx = STANDARD_STEPS.findIndex((s) => s.id === shipment.status);
  const completedUpTo = activeIdx >= 0 ? activeIdx : 0;

  return (
    <div className="space-y-6">
      {isException && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-400/10 p-4 text-xs text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <div>
            <p className="font-heading font-bold uppercase tracking-wider">
              Shipment Exception: {shipment.statusLabel}
            </p>
            {shipment.exceptionMessage && (
              <p className="mt-1 text-amber-100/80">{shipment.exceptionMessage}</p>
            )}
          </div>
        </div>
      )}

      {/* Horizontal compact bar on desktop, vertical steps */}
      <ol className="relative space-y-4">
        {STANDARD_STEPS.map((step, idx) => {
          const isCompleted = idx < completedUpTo;
          const isCurrent = idx === completedUpTo;
          const matchingEvent = shipment.events.find((ev) => ev.status === step.id);

          return (
            <motion.li
              key={step.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.32, delay: idx * 0.04 }}
              className="relative flex items-start gap-4"
            >
              {/* Vertical connector line */}
              {idx < STANDARD_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`absolute left-[15px] top-8 h-full w-[2px] ${
                    isCompleted ? "bg-[#C8FF2E]/70" : "bg-white/10"
                  }`}
                />
              )}

              {/* Step dot */}
              <div
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all ${
                  isCompleted
                    ? "border-[#C8FF2E] bg-[#C8FF2E] text-[#070A05]"
                    : isCurrent
                    ? "border-[#C8FF2E] bg-[#C8FF2E]/15 text-[#C8FF2E] shadow-[0_0_20px_rgba(200,255,46,0.4)]"
                    : "border-white/15 bg-black/40 text-white/30"
                }`}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4" />
                ) : isCurrent ? (
                  <Truck className="h-3.5 w-3.5" />
                ) : step.id === "delivered" ? (
                  <PackageCheck className="h-3.5 w-3.5" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                )}
              </div>

              <div className="min-w-0 flex-1 pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p
                    className={`font-heading text-sm font-bold ${
                      isCurrent
                        ? "text-[#C8FF2E]"
                        : isCompleted
                        ? "text-white"
                        : "text-white/40"
                    }`}
                  >
                    {step.label}
                  </p>
                  {matchingEvent && (
                    <span className="text-[11px] text-white/50">
                      {new Date(matchingEvent.timestamp).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  )}
                </div>
                {matchingEvent && (
                  <p className="mt-0.5 text-xs text-white/60">
                    {matchingEvent.activity}
                    {matchingEvent.location ? (
                      <span className="ml-2 inline-flex items-center gap-1 text-white/45">
                        <MapPin className="h-3 w-3" /> {matchingEvent.location}
                      </span>
                    ) : null}
                  </p>
                )}
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
