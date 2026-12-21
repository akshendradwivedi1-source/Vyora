"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function Preloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 750);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="vyora-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: "-100%" }}
          transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#C8FF2E] funky-dots text-[#0F3526]"
          aria-hidden="true"
        >
          <motion.div
            initial={{ scale: 0.7, rotate: -12 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 18 }}
            className="flex flex-col items-center"
          >
            <span className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-[#0F3526] bg-[#FFE436] text-[#0F3526] funky-shadow">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-9 w-9">
                <path d="M12 2L14.9 9.1L22 12L14.9 14.9L12 22L9.1 14.9L2 12L9.1 9.1L12 2Z" />
              </svg>
            </span>
            <p className="mt-5 font-display text-4xl sm:text-5xl font-extrabold tracking-[0.12em] text-[#0F3526]">
              VYORA
            </p>
            <span className="mt-2 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em]">
              Good Energy · Great Vibes
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
