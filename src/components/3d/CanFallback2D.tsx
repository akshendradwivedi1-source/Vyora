"use client";

import React from "react";
import type { Product } from "@/types";

interface CanFallback2DProps {
  product: Product;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function CanFallback2D({ product, className = "", size = "md" }: CanFallback2DProps) {
  const heightClass =
    size === "sm" ? "h-40" : size === "lg" ? "h-[310px] sm:h-[360px]" : "h-56";

  return (
    <div
      className={`relative mx-auto flex w-full items-center justify-center select-none overflow-visible py-2 ${heightClass} ${className}`}
      aria-label={`${product.name} can preview`}
    >
      {/* Ambient glow */}
      <div
        className="pointer-events-none absolute inset-4 rounded-full blur-2xl opacity-45 transition-colors duration-700"
        style={{
          background: `radial-gradient(circle, ${product.theme.primary} 0%, ${product.theme.secondary} 45%, transparent 72%)`,
        }}
      />

      {/* Stylized Metallic Can */}
      <div
        className="relative aspect-[1/2.08] h-full rounded-[20px] shadow-[0_24px_56px_rgba(0,0,0,0.6)] transition-all duration-700 animate-float-slow overflow-hidden border border-white/25"
        style={{
          background: `linear-gradient(115deg, ${product.theme.surfaceDeep} 0%, ${product.theme.canBodyBottom} 16%, ${product.theme.canBodyTop} 46%, #ffffff66 56%, ${product.theme.canBodyTop} 66%, ${product.theme.canBodyBottom} 88%, ${product.theme.surfaceDeep} 100%)`,
        }}
      >
        {/* Top brushed silver neck */}
        <div
          className="h-[7%] w-full border-b border-black/20"
          style={{
            background:
              "linear-gradient(90deg, #6f7782 0%, #f1f5f9 32%, #9aa3ae 58%, #ffffff 74%, #646c76 100%)",
          }}
        />

        {/* Metallic bevel collar */}
        <div className="h-[2.5%] w-full bg-gradient-to-b from-black/25 to-transparent" />

        {/* Can Label Art */}
        <div className="relative flex h-[84%] w-full flex-col items-center justify-between px-3 py-5 text-center">
          {/* Specular vertical stripe */}
          <div className="pointer-events-none absolute inset-y-0 left-[22%] w-[16%] bg-gradient-to-r from-transparent via-white/35 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-[12%] w-[8%] bg-gradient-to-r from-transparent via-black/25 to-transparent" />

          {/* Top pill */}
          <div
            className="relative z-10 rounded-full px-2.5 py-0.5 text-[8px] font-bold tracking-[0.22em] uppercase"
            style={{
              backgroundColor: product.theme.canStripe,
              color: product.theme.primary,
            }}
          >
            {product.theme.badgeText}
          </div>

          {/* Giant vertical-ish VYORA wordmark */}
          <div className="relative z-10 my-auto flex flex-col items-center">
            <span
              className="font-display text-2xl sm:text-3xl font-extrabold tracking-[0.14em] leading-none"
              style={{
                color: product.theme.canStripe,
                writingMode: "vertical-rl",
                transform: "rotate(180deg)",
                textShadow: "0 1px 0 rgba(255,255,255,0.28)",
              }}
            >
              VYORA
            </span>
          </div>

          {/* Bottom flavor specs */}
          <div className="relative z-10 flex flex-col items-center gap-1">
            <span
              className="font-heading text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.16em]"
              style={{ color: product.theme.canStripe }}
            >
              {product.shortName}
            </span>
            <span
              className="text-[7px] font-semibold uppercase tracking-[0.2em] opacity-80"
              style={{ color: product.theme.canStripe }}
            >
              {product.volumeMl}ML · {product.caffeineMg}MG · 0 SUGAR
            </span>
          </div>
        </div>

        {/* Bottom silver rim */}
        <div
          className="absolute bottom-0 inset-x-0 h-[5.5%] border-t border-black/20"
          style={{
            background:
              "linear-gradient(90deg, #525961 0%, #dce3ea 35%, #7c848d 65%, #f8fafc 82%, #474d54 100%)",
          }}
        />
      </div>
    </div>
  );
}
