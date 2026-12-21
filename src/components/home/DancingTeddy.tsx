"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface DancingTeddyProps {
  mood?: "wave" | "groove" | "peek";
  greeting?: string;
  className?: string;
}

const PHRASES = [
  "Good vibes only! ✨",
  "0g sugar, 100% spark ⚡",
  "Sip & shine! 🌸",
  "Let's groove! 🧸",
];

export function DancingTeddy({
  mood = "groove",
  greeting = "Hey! Sip VYORA ✨",
  className = "",
}: DancingTeddyProps) {
  const prefersReduced = useReducedMotion();
  const [spinCount, setSpinCount] = useState(0);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [showBubble, setShowBubble] = useState(mood === "wave");
  const [blushing, setBlushing] = useState(false);

  const handleTap = () => {
    setSpinCount((c) => c + 1);
    setPhraseIdx((i) => (i + 1) % PHRASES.length);
    setShowBubble(true);
    setBlushing(true);
    window.setTimeout(() => setBlushing(false), 1200);
  };

  return (
    <div
      className={`relative inline-flex flex-col items-center select-none ${className}`}
      onMouseEnter={() => setShowBubble(true)}
      onMouseLeave={() => {
        if (mood !== "wave") setShowBubble(false);
      }}
    >
      {/* Cute Speech Bubble */}
      <AnimatePresence>
        {showBubble && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.85 }}
            transition={{ duration: 0.22 }}
            className="mb-1.5 whitespace-nowrap rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-3 py-1 text-[11px] font-heading font-extrabold text-[#0F3526] funky-shadow-sm"
          >
            {spinCount === 0 ? greeting : PHRASES[phraseIdx]}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Dancing Teddy SVG */}
      <motion.button
        type="button"
        onClick={handleTap}
        aria-label="Dancing VYORA teddy mascot — click to spin and say hi"
        animate={
          prefersReduced
            ? undefined
            : {
                y: [0, -8, 0, -5, 0],
                rotate:
                  spinCount > 0
                    ? spinCount * 360
                    : mood === "wave"
                    ? [-4, 5, -4]
                    : [-6, 6, -6],
              }
        }
        transition={
          spinCount > 0
            ? { duration: 0.65, ease: "easeOut" }
            : {
                duration: 2.6,
                repeat: Infinity,
                ease: "easeInOut",
              }
        }
        whileHover={{ scale: 1.12 }}
        whileTap={{ scale: 0.9 }}
        className="relative cursor-pointer focus:outline-none"
      >
        {/* Mini sparkle burst when clicked */}
        <AnimatePresence>
          {blushing && !prefersReduced && (
            <motion.span
              key={spinCount}
              initial={{ opacity: 1, scale: 0.5 }}
              animate={{ opacity: 0, scale: 1.7, y: -18 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
              className="pointer-events-none absolute -top-3 right-0 text-sm"
            >
              🌸✨
            </motion.span>
          )}
        </AnimatePresence>

        <svg
          viewBox="0 0 120 130"
          className="h-24 w-24 sm:h-28 sm:w-28 drop-shadow-[3px_4px_0px_#0F3526]"
          fill="none"
        >
          {/* Left & Right Ears */}
          <circle cx="30" cy="30" r="14" fill="#D99B66" stroke="#0F3526" strokeWidth="3.5" />
          <circle cx="30" cy="30" r="7" fill="#FFB8D9" />
          <circle cx="90" cy="30" r="14" fill="#D99B66" stroke="#0F3526" strokeWidth="3.5" />
          <circle cx="90" cy="30" r="7" fill="#FFB8D9" />

          {/* Tiny VYORA Lime Beanie / Cap */}
          <path
            d="M42 22 C44 8, 76 8, 78 22 Z"
            fill="#C8FF2E"
            stroke="#0F3526"
            strokeWidth="3.5"
          />
          <rect
            x="38"
            y="19"
            width="44"
            height="8"
            rx="4"
            fill="#FFE436"
            stroke="#0F3526"
            strokeWidth="3"
          />

          {/* Body */}
          <ellipse cx="60" cy="88" rx="28" ry="26" fill="#D99B66" stroke="#0F3526" strokeWidth="3.5" />
          <ellipse cx="60" cy="90" rx="17" ry="16" fill="#FFF9EE" />

          {/* VYORA Mini Scarf */}
          <path
            d="M38 66 Q60 76 82 66 L78 76 Q60 84 42 76 Z"
            fill="#1FE4D4"
            stroke="#0F3526"
            strokeWidth="3"
          />

          {/* Waving Left Arm */}
          <motion.g
            animate={
              prefersReduced
                ? undefined
                : { rotate: mood === "wave" ? [-18, 22, -18] : [-10, 14, -10] }
            }
            transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
            style={{ originX: "34px", originY: "76px" }}
          >
            <ellipse
              cx="23"
              cy="68"
              rx="10"
              ry="15"
              transform="rotate(-32 23 68)"
              fill="#D99B66"
              stroke="#0F3526"
              strokeWidth="3.5"
            />
          </motion.g>

          {/* Right Arm holding tiny VYORA can */}
          <motion.g
            animate={prefersReduced ? undefined : { rotate: [8, -10, 8] }}
            transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
            style={{ originX: "86px", originY: "76px" }}
          >
            <ellipse
              cx="94"
              cy="78"
              rx="10"
              ry="14"
              transform="rotate(25 94 78)"
              fill="#D99B66"
              stroke="#0F3526"
              strokeWidth="3.5"
            />
            {/* Tiny VYORA Can */}
            <rect
              x="95"
              y="62"
              width="14"
              height="22"
              rx="4"
              fill="#C8FF2E"
              stroke="#0F3526"
              strokeWidth="2.5"
            />
            <line x1="96" y1="68" x2="108" y2="68" stroke="#0F3526" strokeWidth="2" />
          </motion.g>

          {/* Feet */}
          <ellipse cx="42" cy="114" rx="12" ry="9" fill="#C98852" stroke="#0F3526" strokeWidth="3.5" />
          <ellipse cx="78" cy="114" rx="12" ry="9" fill="#C98852" stroke="#0F3526" strokeWidth="3.5" />
          <circle cx="42" cy="114" r="4" fill="#FFB8D9" />
          <circle cx="78" cy="114" r="4" fill="#FFB8D9" />

          {/* Head */}
          <circle cx="60" cy="45" r="26" fill="#D99B66" stroke="#0F3526" strokeWidth="3.5" />
          {/* Snout */}
          <ellipse cx="60" cy="52" rx="12" ry="9" fill="#FFF9EE" stroke="#0F3526" strokeWidth="2.5" />
          <ellipse cx="60" cy="49" rx="4.5" ry="3.2" fill="#0F3526" />
          <path d="M55 55 Q60 59 65 55" stroke="#0F3526" strokeWidth="2.5" strokeLinecap="round" />

          {/* Eyes (happy wink when clicked) */}
          {blushing ? (
            <>
              <path d="M44 41 Q48 37 52 41" stroke="#0F3526" strokeWidth="3" strokeLinecap="round" />
              <path d="M68 41 Q72 37 76 41" stroke="#0F3526" strokeWidth="3" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="48" cy="41" r="3.5" fill="#0F3526" />
              <circle cx="49" cy="40" r="1.2" fill="#FFF9EE" />
              <circle cx="72" cy="41" r="3.5" fill="#0F3526" />
              <circle cx="73" cy="40" r="1.2" fill="#FFF9EE" />
            </>
          )}

          {/* Rosy Pastel Pink Cheeks */}
          <circle cx="41" cy="49" r={blushing ? "5" : "4"} fill="#FFB8D9" opacity="0.9" />
          <circle cx="79" cy="49" r={blushing ? "5" : "4"} fill="#FFB8D9" opacity="0.9" />
        </svg>
      </motion.button>
    </div>
  );
}
