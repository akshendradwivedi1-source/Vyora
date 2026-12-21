"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Camera } from "lucide-react";

/**
 * Subtle non-blocking camera-flash reveal when entering a section.
 */
export function CameraFlashTrigger() {
  const prefersReduced = useReducedMotion();
  const [flashed, setFlashed] = useState(false);

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      viewport={{ once: true, amount: 0.25 }}
      onViewportEnter={() => {
        setFlashed(true);
        window.setTimeout(() => setFlashed(false), 380);
      }}
      className="pointer-events-none fixed inset-0 z-[95]"
    >
      <AnimatePresence>
        {flashed && (
          <motion.div
            initial={{ opacity: 0.34 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36, ease: "easeOut" }}
            className="h-full w-full bg-[#FFF9EE]"
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

interface PolaroidCardProps {
  src: string;
  alt: string;
  caption: string;
  tag?: string;
  tilt?: number;
  tapeColor?: string;
  className?: string;
}

/**
 * Scrapbook-style Polaroid picture frame that settles into place & flashes on click.
 */
export function PolaroidCard({
  src,
  alt,
  caption,
  tag = "SNAP!",
  tilt = -2.5,
  tapeColor = "#FFB8D9",
  className = "",
}: PolaroidCardProps) {
  const prefersReduced = useReducedMotion();
  const [clickedFlash, setClickedFlash] = useState(false);

  const triggerSnapshot = () => {
    setClickedFlash(true);
    window.setTimeout(() => setClickedFlash(false), 320);
  };

  return (
    <motion.div
      initial={prefersReduced ? undefined : { opacity: 0, y: 24, rotate: tilt * 2.2, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt, scale: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      whileHover={prefersReduced ? undefined : { rotate: 0, scale: 1.03, y: -4 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      onClick={triggerSnapshot}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerSnapshot();
        }
      }}
      className={`group relative cursor-pointer rounded-[24px] border-[3px] border-[#0F3526] bg-[#FFF9EE] p-3.5 pb-5 text-[#0F3526] funky-shadow-lg ${className}`}
    >
      {/* Masking tape sticker on top */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-3.5 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 rounded-sm border-2 border-[#0F3526] opacity-95"
        style={{ backgroundColor: tapeColor }}
      />

      <div className="relative overflow-hidden rounded-[16px] border-2 border-[#0F3526] aspect-[4/3]">
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 1024px) 100vw, 45vw"
        />
        {/* Shutter corner brackets */}
        <span className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 border-l-2 border-t-2 border-[#FFF9EE]/80 opacity-0 transition-opacity group-hover:opacity-100" />
        <span className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 border-r-2 border-t-2 border-[#FFF9EE]/80 opacity-0 transition-opacity group-hover:opacity-100" />
        <span className="pointer-events-none absolute left-2.5 bottom-2.5 h-3.5 w-3.5 border-l-2 border-b-2 border-[#FFF9EE]/80 opacity-0 transition-opacity group-hover:opacity-100" />
        <span className="pointer-events-none absolute right-2.5 bottom-2.5 h-3.5 w-3.5 border-r-2 border-b-2 border-[#FFF9EE]/80 opacity-0 transition-opacity group-hover:opacity-100" />

        {/* Click camera flash pulse */}
        <AnimatePresence>
          {clickedFlash && (
            <motion.div
              initial={{ opacity: 0.85 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="pointer-events-none absolute inset-0 bg-white"
            />
          )}
        </AnimatePresence>
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-2 px-1">
        <p className="font-display text-sm sm:text-base font-extrabold text-[#0F3526]">
          {caption}
        </p>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#0F3526] bg-[#FFE436] px-2.5 py-0.5 text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#0F3526]">
          <Camera className="h-3 w-3" /> {tag}
        </span>
      </div>
    </motion.div>
  );
}
