"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

type BlossomVariant = "hero" | "showcase" | "story" | "ingredients" | "lifestyle";

const PETALS = [
  { left: "6%", delay: 0, dur: 9.5, drift: 26, size: 16, color: "#FFB8D9" },
  { left: "18%", delay: 2.2, dur: 11.2, drift: -22, size: 14, color: "#FFD6BA" },
  { left: "34%", delay: 1.1, dur: 10.4, drift: 30, size: 18, color: "#FFB8D9" },
  { left: "58%", delay: 3.4, dur: 12.1, drift: -28, size: 15, color: "#FFE436" },
  { left: "76%", delay: 0.7, dur: 9.8, drift: 24, size: 17, color: "#FFB8D9" },
  { left: "91%", delay: 2.8, dur: 11.5, drift: -18, size: 14, color: "#1FE4D4" },
];

function FlowerSvg({ color = "#FFB8D9", size = 36 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="32"
          cy="15"
          rx="9"
          ry="13"
          fill={color}
          stroke="#0F3526"
          strokeWidth="2.5"
          transform={`rotate(${deg} 32 32)`}
        />
      ))}
      <circle cx="32" cy="32" r="8" fill="#FFE436" stroke="#0F3526" strokeWidth="2.5" />
    </svg>
  );
}

function ButterflySvg({ color = "#FFB8D9" }: { color?: string }) {
  return (
    <svg width="38" height="32" viewBox="0 0 48 40" fill="none" aria-hidden="true">
      <path
        d="M24 20 C14 4, 2 8, 6 20 C2 28, 12 34, 24 22 Z"
        fill={color}
        stroke="#0F3526"
        strokeWidth="2.4"
      />
      <path
        d="M24 20 C34 4, 46 8, 42 20 C46 28, 36 34, 24 22 Z"
        fill="#1FE4D4"
        stroke="#0F3526"
        strokeWidth="2.4"
      />
      <line x1="24" y1="11" x2="24" y2="30" stroke="#0F3526" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function CloudSvg() {
  return (
    <svg width="96" height="52" viewBox="0 0 110 60" fill="none" aria-hidden="true">
      <path
        d="M24 48 H84 C96 48 102 38 98 28 C95 20 86 16 78 19 C74 8 60 4 49 10 C42 13 38 19 36 24 C24 22 14 29 14 38 C14 44 19 48 24 48 Z"
        fill="#FFF9EE"
        stroke="#0F3526"
        strokeWidth="3"
      />
    </svg>
  );
}

export function BlossomLayer({ variant }: { variant: BlossomVariant }) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-[5]"
    >
      {/* Falling cherry-blossom petals on hero & showcase */}
      {(variant === "hero" || variant === "showcase") &&
        PETALS.map((p, i) => (
          <motion.div
            key={i}
            initial={{ y: -40, x: 0, opacity: 0, rotate: 0 }}
            animate={{
              y: ["0%", "115vh"],
              x: [0, p.drift, -p.drift * 0.6, p.drift * 0.5],
              opacity: [0, 0.9, 0.85, 0],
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
                strokeWidth="1.6"
              />
            </svg>
          </motion.div>
        ))}

      {/* Floating Flowers + Cloud + Butterfly combinations by section */}
      {variant === "hero" && (
        <>
          <motion.div
            animate={{ y: [-6, 8, -6], rotate: [0, 15, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="hidden sm:block absolute left-[18%] top-[14%]"
          >
            <FlowerSvg color="#FFB8D9" size={40} />
          </motion.div>
          <motion.div
            animate={{ x: [0, 48, 0], y: [0, -14, 4, 0] }}
            transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
            className="hidden md:block absolute right-[20%] top-[14%]"
          >
            <ButterflySvg color="#FFB8D9" />
          </motion.div>
          <motion.div
            animate={{ x: [-12, 16, -12] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            className="hidden lg:block absolute left-[3%] top-[10%] opacity-85"
          >
            <CloudSvg />
          </motion.div>
        </>
      )}

      {variant === "story" && (
        <>
          <motion.div
            animate={{ y: [0, -12, 0], rotate: [-8, 10, -8] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            className="hidden md:block absolute right-[6%] top-[12%]"
          >
            <FlowerSvg color="#FFD6BA" size={44} />
          </motion.div>
          <motion.div
            animate={{ x: [0, -40, 0], y: [0, 12, -8, 0] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            className="hidden lg:block absolute left-[46%] top-[8%]"
          >
            <ButterflySvg color="#FFE436" />
          </motion.div>
        </>
      )}

      {variant === "ingredients" && (
        <>
          <motion.div
            animate={{ y: [0, -14, 0], scale: [1, 1.08, 1] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
            className="hidden md:block absolute left-[5%] top-[16%]"
          >
            <FlowerSvg color="#FFB8D9" size={38} />
          </motion.div>
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="hidden md:block absolute right-[6%] top-[18%] text-2xl"
          >
            💖
          </motion.div>
        </>
      )}

      {variant === "lifestyle" && (
        <>
          <motion.div
            animate={{ x: [0, 35, 0], y: [0, -12, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="hidden md:block absolute right-[12%] top-[10%]"
          >
            <ButterflySvg color="#FFB8D9" />
          </motion.div>
          <motion.div
            animate={{ y: [0, -10, 0], scale: [1, 1.12, 1] }}
            transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
            className="hidden sm:block absolute left-[7%] top-[14%]"
          >
            <FlowerSvg color="#C8FF2E" size={36} />
          </motion.div>
        </>
      )}
    </div>
  );
}
