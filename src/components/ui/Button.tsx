"use client";

import React from "react";
import { clsx } from "clsx";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "outline" | "dark";
  size?: "sm" | "md" | "lg";
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-full font-heading font-semibold tracking-tight transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]",
        size === "sm" && "px-4 py-2 text-xs",
        size === "md" && "px-6 py-3 text-sm",
        size === "lg" && "px-8 py-4 text-base",
        variant === "primary" &&
          "bg-[#C8FF2E] text-[#070A05] hover:bg-white hover:shadow-[0_0_32px_rgba(200,255,46,0.45)]",
        variant === "dark" &&
          "bg-black/80 text-white border border-white/15 hover:bg-white hover:text-black",
        variant === "outline" &&
          "border border-white/25 text-white hover:border-white hover:bg-white hover:text-[#07070B]",
        variant === "ghost" && "text-white/80 hover:text-white hover:bg-white/10",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
