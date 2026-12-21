"use client";

import React from "react";
import { motion } from "framer-motion";

export function WaveDivider({
  fill = "#FFF9EE",
  bg = "transparent",
  flip = false,
}: {
  fill?: string;
  bg?: string;
  flip?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden leading-none pointer-events-none select-none"
      style={{ backgroundColor: bg }}
    >
      <svg
        viewBox="0 0 1440 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`block w-full h-10 sm:h-14 lg:h-[72px] ${flip ? "rotate-180" : ""}`}
        preserveAspectRatio="none"
      >
        <path
          d="M0 36C120 72 240 0 360 36C480 72 600 0 720 36C840 72 960 0 1080 36C1200 72 1320 0 1440 36V72H0V36Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}

export function CitrusSliceSvg({ className = "w-20 h-20" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="#FFE436" stroke="#0F3526" strokeWidth="4" />
      <circle cx="50" cy="50" r="37" fill="#FFF9EE" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <path
          key={angle}
          d="M50 50 L38 20 A32 32 0 0 1 62 20 Z"
          fill="#FF9F1C"
          stroke="#0F3526"
          strokeWidth="2"
          transform={`rotate(${angle} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="8" fill="#FFF9EE" stroke="#0F3526" strokeWidth="2.5" />
    </svg>
  );
}

export function LimeSliceSvg({ className = "w-20 h-20" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="#0F3526" />
      <circle cx="50" cy="50" r="40" fill="#C8FF2E" />
      <circle cx="50" cy="50" r="33" fill="#FFF9EE" />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path
          key={angle}
          d="M50 50 L34 22 A30 30 0 0 1 66 22 Z"
          fill="#9EF01A"
          stroke="#0F3526"
          strokeWidth="2"
          transform={`rotate(${angle} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="7" fill="#FFF9EE" stroke="#0F3526" strokeWidth="2.5" />
    </svg>
  );
}

export function BerryClusterSvg({ className = "w-20 h-20" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" aria-hidden="true">
      <path d="M50 26 C40 6, 22 10, 28 28 C38 28, 46 28, 50 26Z" fill="#C8FF2E" stroke="#0F3526" strokeWidth="3" />
      <path d="M50 26 C60 6, 78 10, 72 28 C62 28, 54 28, 50 26Z" fill="#1FE4D4" stroke="#0F3526" strokeWidth="3" />
      <circle cx="34" cy="48" r="18" fill="#FF2E88" stroke="#0F3526" strokeWidth="4" />
      <circle cx="66" cy="48" r="18" fill="#FF5CA8" stroke="#0F3526" strokeWidth="4" />
      <circle cx="50" cy="70" r="19" fill="#FF2E88" stroke="#0F3526" strokeWidth="4" />
      <circle cx="28" cy="42" r="4" fill="#FFF9EE" />
      <circle cx="60" cy="42" r="4" fill="#FFF9EE" />
      <circle cx="44" cy="64" r="4" fill="#FFF9EE" />
    </svg>
  );
}

export function MangoIconSvg({ className = "w-20 h-20" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" aria-hidden="true">
      <path d="M56 20 C68 8, 86 12, 82 28 C72 32, 62 28, 56 20Z" fill="#C8FF2E" stroke="#0F3526" strokeWidth="3.5" />
      <path
        d="M52 24 C78 24, 90 50, 74 74 C60 94, 28 92, 18 70 C8 48, 26 24, 52 24Z"
        fill="#FF6B1A"
        stroke="#0F3526"
        strokeWidth="4"
      />
      <path
        d="M44 34 C58 34, 68 48, 60 64"
        stroke="#FFE436"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="34" cy="46" r="4.5" fill="#FFF9EE" />
    </svg>
  );
}

export function BotanicalLeafSvg({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" aria-hidden="true">
      <path
        d="M16 84 C16 38, 46 14, 86 14 C86 56, 62 84, 16 84Z"
        fill="#1FE4D4"
        stroke="#0F3526"
        strokeWidth="4"
      />
      <path d="M22 78 L78 22" stroke="#0F3526" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M40 60 L38 38" stroke="#0F3526" strokeWidth="3" strokeLinecap="round" />
      <path d="M56 44 L72 46" stroke="#0F3526" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function SunburstSticker({
  label = "GOOD VIBES",
  sublabel = "0G SUGAR",
  bg = "#FFE436",
  text = "#0F3526",
  className = "",
}: {
  label?: string;
  sublabel?: string;
  bg?: string;
  text?: string;
  className?: string;
}) {
  return (
    <motion.div
      animate={{ rotate: [0, 360] }}
      transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
      className={`relative inline-flex items-center justify-center select-none ${className}`}
    >
      <svg viewBox="0 0 120 120" className="h-24 w-24 sm:h-28 sm:w-28 drop-shadow-[3px_4px_0px_#0F3526]">
        <path
          d="M60 4 L71 18 L89 12 L91 30 L108 35 L100 52 L113 65 L98 76 L102 94 L84 96 L78 113 L60 105 L42 113 L36 96 L18 94 L22 76 L7 65 L20 52 L12 35 L29 30 L31 12 L49 18 Z"
          fill={bg}
          stroke="#0F3526"
          strokeWidth="3.5"
        />
      </svg>
      <div
        className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight"
        style={{ color: text }}
      >
        <span className="font-display text-[11px] font-extrabold tracking-tight uppercase px-3">
          {label}
        </span>
        <span className="font-heading text-[9px] font-bold uppercase opacity-80">
          {sublabel}
        </span>
      </div>
    </motion.div>
  );
}

export function FlavorFruitIllustration({
  slug,
  className = "w-16 h-16",
}: {
  slug: string;
  className?: string;
}) {
  const s = slug.toLowerCase();
  if (s.includes("berry")) return <BerryClusterSvg className={className} />;
  if (s.includes("tropical") || s.includes("mango")) return <MangoIconSvg className={className} />;
  if (s.includes("original")) return <BotanicalLeafSvg className={className} />;
  return <CitrusSliceSvg className={className} />;
}
