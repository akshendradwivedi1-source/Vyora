"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Shield, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/drinks", label: "Our Drinks" },
  { href: "/story", label: "Our Story" },
  { href: "/discover", label: "Discover" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { totals, openCart, openAuthPrompt, hydrated } = useCart();
  const { user, emailVerified, profile, isAdmin } = useAuth();
  const isLoggedIn = Boolean(user && emailVerified);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Clean distraction-free brand header on authentication screens
  if (pathname.startsWith("/auth")) {
    return (
      <header className="fixed inset-x-0 top-0 z-50 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-center px-4">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-black/40 px-5 py-2.5 backdrop-blur-md">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C8FF2E] text-[#070A05]">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M12 2L14.9 9.1L22 12L14.9 14.9L12 22L9.1 14.9L2 12L9.1 9.1L12 2Z" />
              </svg>
            </span>
            <span className="font-display text-lg font-extrabold tracking-[0.16em] text-white">
              VYORA
            </span>
          </div>
        </div>
      </header>
    );
  }

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? "py-3" : "py-5"
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={`flex items-center justify-between rounded-full px-4 py-2.5 sm:px-6 transition-all duration-500 ${
              scrolled
                ? "glass-panel shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
                : "bg-black/25 backdrop-blur-md border border-white/10"
            }`}
          >
            {/* VYORA Logo */}
            <Link
              href="/"
              className="group flex items-center gap-2.5 focus:outline-none"
              aria-label="VYORA Home"
            >
              <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#C8FF2E] text-[#070A05] transition-transform duration-300 group-hover:rotate-12">
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                  <path d="M12 2L14.9 9.1L22 12L14.9 14.9L12 22L9.1 14.9L2 12L9.1 9.1L12 2Z" />
                </svg>
              </span>
              <span className="font-display text-lg sm:text-xl font-extrabold tracking-[0.16em] text-white">
                VYORA
              </span>
            </Link>

            {/* Desktop links */}
            <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                      active ? "text-[#070A05]" : "text-white/80 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="vyora-nav-pill"
                        className="absolute inset-0 rounded-full bg-[#C8FF2E]"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Link
                  href="/admin"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#C8FF2E]/40 bg-[#C8FF2E]/10 px-3 py-1.5 text-xs font-semibold text-[#C8FF2E] transition hover:bg-[#C8FF2E] hover:text-[#070A05]"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}

              {isLoggedIn ? (
                <Link
                  href="/account"
                  className="flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 text-xs font-heading font-semibold text-white/90 transition hover:border-white/40 hover:bg-white/15"
                  aria-label="My Account"
                  title={profile?.fullName || user?.email || "My Account"}
                >
                  <User className="h-4 w-4" />
                  <span className="hidden lg:inline">Account</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthPrompt("navbar")}
                  className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-full border border-white/25 bg-white/5 px-4 text-xs font-heading font-bold text-white transition hover:border-[#C8FF2E] hover:text-[#C8FF2E] cursor-pointer"
                  aria-label="Login or Sign Up"
                >
                  <User className="h-3.5 w-3.5" />
                  Login / Sign Up
                </button>
              )}

              <button
                onClick={openCart}
                className="relative flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-heading font-bold text-[#07070B] transition hover:bg-[#C8FF2E] cursor-pointer"
                aria-label={`Open shopping cart with ${totals.totalItems} items`}
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="hidden sm:inline">Cart</span>
                {hydrated && totals.totalItems > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#07070B] px-1 text-[11px] font-bold text-[#C8FF2E]">
                    {totals.totalItems}
                  </span>
                )}
              </button>

              <button
                onClick={() => setMobileOpen((prev) => !prev)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white md:hidden"
                aria-label="Toggle mobile menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/80 backdrop-blur-xl md:hidden"
          >
            <motion.nav
              initial={{ y: -24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -24, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex h-full flex-col justify-center gap-4 px-8"
              aria-label="Mobile navigation"
            >
              {NAV_LINKS.map((link, idx) => (
                <motion.div
                  key={link.href}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Link
                    href={link.href}
                    className="font-display text-4xl font-extrabold tracking-tight text-white transition hover:text-[#C8FF2E]"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <div className="mt-6 flex flex-wrap gap-3 pt-6 border-t border-white/15">
                <Link
                  href="/cart"
                  className="rounded-full bg-[#C8FF2E] px-5 py-2.5 text-sm font-bold text-[#070A05]"
                >
                  View Cart ({totals.totalItems})
                </Link>
                {isLoggedIn ? (
                  <Link
                    href="/account"
                    className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    My Account
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openAuthPrompt("navbar");
                    }}
                    className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                  >
                    Login / Sign Up
                  </button>
                )}
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="rounded-full border border-[#C8FF2E]/40 bg-[#C8FF2E]/10 px-5 py-2.5 text-sm font-semibold text-[#C8FF2E]"
                  >
                    Admin
                  </Link>
                )}
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
