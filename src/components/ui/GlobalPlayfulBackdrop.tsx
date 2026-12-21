"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const GLOBAL_PETALS = [
  { left: "7%", delay: 0.3, dur: 11.5, drift: 24, color: "#FFB8D9", size: 13 },
  { left: "24%", delay: 1.9, dur: 13, drift: -20, color: "#FFE436", size: 12 },
  { left: "58%", delay: 0.9, dur: 12, drift: 26, color: "#FFB8D9", size: 14 },
  { left: "82%", delay: 2.8, dur: 10.8, drift: -18, color: "#1FE4D4", size: 12 },
];

export function GlobalPlayfulBackdrop() {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const [navFlash, setNavFlash] = useState(false);

  // Brief non-blocking camera shutter flash on route transitions
  useEffect(() => {
    if (prefersReduced) return;
    if (pathname.startsWith("/admin") || pathname.startsWith("/checkout")) return;

    setNavFlash(true);
    const t = window.setTimeout(() => setNavFlash(false), 300);
    return () => window.clearTimeout(t);
  }, [pathname, prefersReduced]);

  if (prefersReduced) return null;

  const isAdmin = pathname.startsWith("/admin");
  const isCheckout = pathname.startsWith("/checkout");
  const isTrack = pathname.startsWith("/track");
  const isHome = pathname === "/";

  const accentEmoji = pathname.startsWith("/drinks")
    ? "🍊"
    : pathname.startsWith("/cart")
    ? "💖"
    : pathname.startsWith("/story")
    ? "📸"
    : pathname.startsWith("/contact")
    ? "🌸"
    : pathname.startsWith("/discover")
    ? "🍍"
    : "✨";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[25] overflow-hidden"
    >
      {/* Brief camera shutter flash */}
      <AnimatePresence>
        {navFlash && (
          <motion.div
            key={`flash-${pathname}`}
            initial={{ opacity: 0.22 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="absolute inset-0 bg-[#FFF9EE]"
          />
        )}
      </AnimatePresence>

      {/* Subtle outer corner sparkle on Track (never obstructs Google Maps) */}
      {isTrack && (
        <motion.div
          animate={{ y: [0, -8, 0], rotate: [0, 12, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="hidden lg:block absolute left-6 bottom-8 text-xl opacity-65"
        >
          🌸
        </motion.div>
      )}

      {/* Lightweight falling petals & route-specific floating accents on customer pages */}
      {!isAdmin && !isCheckout && !isTrack && !isHome && (
        <>
          {GLOBAL_PETALS.map((p, idx) => (
            <motion.div
              key={`${pathname}-petal-${idx}`}
              initial={{ y: -30, opacity: 0 }}
              animate={{
                y: ["0vh", "105vh"],
                x: [0, p.drift, -p.drift * 0.5, 0],
                opacity: [0, 0.72, 0.68, 0],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: p.dur,
                delay: p.delay,
                repeat: Infinity,
                ease: "linear",
              }}
              style={{ left: p.left, position: "absolute", top: 0 }}
            >
              <svg width={p.size} height={p.size * 1.2} viewBox="0 0 20 24" fill="none">
                <path
                  d="M10 1 C17 6, 19 16, 10 23 C1 16, 3 6, 10 1 Z"
                  fill={p.color}
                  stroke="#0F3526"
                  strokeWidth="1.4"
                />
              </svg>
            </motion.div>
          ))}

          <motion.div
            animate={{ y: [0, -10, 0], rotate: [-6, 6, -6] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="hidden md:block absolute right-8 top-28 text-xl opacity-80"
          >
            {accentEmoji}
          </motion.div>
        </>
      )}
    </div>
  );
}
