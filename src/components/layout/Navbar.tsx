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
  { href: "/rewards", label: "Rewards" },
  { href: "/studio", label: "Personal Studio" },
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
          <div className="inline-flex items-center gap-2.5 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-5 py-2.5 funky-shadow-sm">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C8FF2E] border-2 border-[#0F3526] text-[#0F3526]">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M12 2L14.9 9.1L22 12L14.9 14.9L12 22L9.1 14.9L2 12L9.1 9.1L12 2Z" />
              </svg>
            </span>
            <span className="font-display text-lg font-extrabold tracking-[0.14em] text-[#0F3526]">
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
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled ? "py-2.5" : "py-4"
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={`flex items-center justify-between rounded-full border-2 border-[#0F3526] px-4 py-2 sm:px-5 transition-all duration-300 ${
              scrolled
                ? "bg-[#FFF9EE]/95 backdrop-blur-md shadow-[4px_5px_0px_#0F3526]"
                : "bg-[#FFF9EE]/90 backdrop-blur-md shadow-[3px_4px_0px_#0F3526]"
            }`}
          >
            {/* VYORA Logo */}
            <Link
              href="/"
              className="group flex items-center gap-2.5 focus:outline-none"
              aria-label="VYORA Home"
            >
              <span className="relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] text-[#0F3526] transition-transform duration-300 group-hover:rotate-12 group-hover:scale-105">
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                  <path d="M12 2L14.9 9.1L22 12L14.9 14.9L12 22L9.1 14.9L2 12L9.1 9.1L12 2Z" />
                </svg>
              </span>
              <span className="font-display text-lg sm:text-xl font-extrabold tracking-[0.12em] text-[#0F3526]">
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
                    className={`group/nav relative rounded-full px-4 py-2 text-sm font-heading font-bold transition-colors duration-200 ${
                      active ? "text-[#0F3526]" : "text-[#0F3526]/75 hover:text-[#0F3526]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="vyora-nav-pill"
                        className="absolute inset-0 rounded-full border-2 border-[#0F3526] bg-[#FFE436]"
                        transition={{ type: "spring", stiffness: 440, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                    {!active && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-1.5 left-4 right-4 h-[2px] origin-left scale-x-0 rounded-full bg-[#FF6B1A] transition-transform duration-300 group-hover/nav:scale-x-100"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Link
                  href="/admin"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#1FE4D4] px-3 py-1.5 text-xs font-heading font-extrabold text-[#0F3526] transition hover:-translate-y-0.5 hover:shadow-[2px_3px_0px_#0F3526]"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}

              {isLoggedIn ? (
                <Link
                  href="/account"
                  className="flex h-10 items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FAF1DE] px-3.5 text-xs font-heading font-bold text-[#0F3526] transition hover:-translate-y-0.5 hover:bg-[#C8FF2E]"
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
                  className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-white px-4 text-xs font-heading font-extrabold text-[#0F3526] transition hover:-translate-y-0.5 hover:bg-[#FFE436] cursor-pointer"
                  aria-label="Login or Sign Up"
                >
                  <User className="h-3.5 w-3.5" />
                  Login / Sign Up
                </button>
              )}

              <motion.button
                whileHover={{ scale: 1.05, y: -1 }}
                whileTap={{ scale: 0.94 }}
                onClick={openCart}
                className="relative flex h-10 items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-4 text-sm font-heading font-extrabold text-[#C8FF2E] transition hover:bg-[#FF6B1A] hover:text-[#FFF9EE] cursor-pointer"
                aria-label={`Open shopping cart with ${totals.totalItems} items`}
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="hidden sm:inline">Cart</span>
                {hydrated && totals.totalItems > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FFE436] border border-[#0F3526] px-1 text-[11px] font-extrabold text-[#0F3526]">
                    {totals.totalItems}
                  </span>
                )}
              </motion.button>

              <button
                onClick={() => setMobileOpen((prev) => !prev)}
                className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] text-[#0F3526] md:hidden cursor-pointer"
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
            className="fixed inset-0 z-40 bg-[#0F3526] funky-dots-light md:hidden"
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
                    className="font-display text-4xl font-extrabold tracking-tight text-[#FFF9EE] transition hover:text-[#FFE436]"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <div className="mt-6 flex flex-wrap gap-3 pt-6 border-t-2 border-[#FFF9EE]/20">
                <Link
                  href="/cart"
                  className="rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] px-5 py-2.5 text-sm font-extrabold text-[#0F3526]"
                >
                  View Cart ({totals.totalItems})
                </Link>
                {isLoggedIn ? (
                  <Link
                    href="/account"
                    className="rounded-full border-2 border-[#FFF9EE] px-5 py-2.5 text-sm font-bold text-[#FFF9EE]"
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
                    className="rounded-full border-2 border-[#FFF9EE] px-5 py-2.5 text-sm font-bold text-[#FFF9EE] cursor-pointer"
                  >
                    Login / Sign Up
                  </button>
                )}
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="rounded-full border-2 border-[#1FE4D4] bg-[#1FE4D4]/20 px-5 py-2.5 text-sm font-bold text-[#1FE4D4]"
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
