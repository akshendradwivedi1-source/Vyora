"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, KeyRound, Lock, ShoppingBag, UserPlus, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatInr } from "@/lib/pricing";

export function AuthPromptModal() {
  const pathname = usePathname();
  const {
    authPromptOpen,
    authPromptReason,
    pendingItemPreview,
    closeAuthPrompt,
  } = useCart();

  // Close on Escape key
  useEffect(() => {
    if (!authPromptOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuthPrompt();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [authPromptOpen, closeAuthPrompt]);

  const safeNext = pathname && !pathname.startsWith("/auth") ? pathname : "/";
  const nextQuery = safeNext !== "/" ? `?next=${encodeURIComponent(safeNext)}` : "";

  return (
    <AnimatePresence>
      {authPromptOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAuthPrompt}
            className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-md"
            aria-hidden="true"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="vyora-auth-prompt-title"
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 pointer-events-none"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 14 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="pointer-events-auto relative w-full max-w-md overflow-hidden rounded-[32px] border border-white/15 bg-[#0D0E15] p-7 sm:p-8 shadow-[0_32px_100px_rgba(0,0,0,0.85)]"
            >
              {/* Ambient glow */}
              <div className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-[#C8FF2E]/20 blur-3xl" />

              <button
                type="button"
                onClick={closeAuthPrompt}
                aria-label="Close login prompt"
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/65 transition hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative z-10">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C8FF2E]/15 text-[#C8FF2E]">
                  {authPromptReason === "cart" ? (
                    <ShoppingBag className="h-5 w-5" />
                  ) : (
                    <Lock className="h-5 w-5" />
                  )}
                </div>

                <h2
                  id="vyora-auth-prompt-title"
                  className="mt-4 font-display text-2xl sm:text-3xl font-extrabold leading-tight text-white"
                >
                  {authPromptReason === "cart"
                    ? "Sign in to add to cart"
                    : "Welcome to VYORA"}
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-white/70">
                  {authPromptReason === "cart"
                    ? "Please log in or create an account to add products to your cart."
                    : "Log in or create an account to save your cart, track orders, and unlock faster checkout."}
                </p>

                {/* Pending product preview when triggered from Add to Cart */}
                {authPromptReason === "cart" && pendingItemPreview && (
                  <div className="mt-5 flex items-center gap-3.5 rounded-2xl border border-white/10 bg-black/45 p-3.5">
                    <div
                      className="flex h-14 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 shadow-md"
                      style={{
                        background: `linear-gradient(155deg, ${pendingItemPreview.themePrimary}, ${pendingItemPreview.themeSecondary})`,
                      }}
                    >
                      <span
                        className="font-display text-[8px] font-black tracking-widest"
                        style={{
                          color: pendingItemPreview.themeSurface,
                          writingMode: "vertical-rl",
                          transform: "rotate(180deg)",
                        }}
                      >
                        VYORA
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-heading text-sm font-bold text-white">
                        {pendingItemPreview.name}
                      </p>
                      <p className="text-xs text-white/55">
                        {pendingItemPreview.packLabel} × {pendingItemPreview.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 font-heading text-sm font-extrabold text-[#C8FF2E]">
                      {formatInr(
                        pendingItemPreview.unitPriceInr * pendingItemPreview.quantity
                      )}
                    </span>
                  </div>
                )}

                {authPromptReason === "cart" && (
                  <p className="mt-3 text-[11px] text-[#C8FF2E]/85">
                    We’ll automatically add this product to your cart right after you sign in or verify your email OTP.
                  </p>
                )}

                <div className="mt-6 grid gap-3">
                  <Link
                    href={`/auth/login${nextQuery}`}
                    onClick={closeAuthPrompt}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] py-3.5 font-heading text-sm font-extrabold text-[#070A05] transition hover:bg-white"
                  >
                    <KeyRound className="h-4 w-4" />
                    Log In
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={`/auth/signup${nextQuery}`}
                    onClick={closeAuthPrompt}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/5 py-3.5 font-heading text-sm font-bold text-white transition hover:border-[#C8FF2E] hover:text-[#C8FF2E]"
                  >
                    <UserPlus className="h-4 w-4" />
                    Create Account (Sign Up)
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={closeAuthPrompt}
                  className="mt-4 w-full text-center text-xs font-medium text-white/45 transition hover:text-white cursor-pointer"
                >
                  Continue browsing as guest
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
