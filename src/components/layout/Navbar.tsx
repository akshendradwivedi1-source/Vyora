"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  LogOut,
  Menu,
  Package,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  Trophy,
  User,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { UserAvatar } from "@/components/ui/UserAvatar";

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
  const { user, emailVerified, profile, isAdmin, signOut } = useAuth();
  const isLoggedIn = Boolean(user && emailVerified);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const displayName =
    (profile?.fullName || "").trim() ||
    (user?.user_metadata?.full_name as string | undefined)?.trim() ||
    (user?.email || "Member").split("@")[0];
  const shortName = displayName.split(/\s+/)[0];
  const avatarUrl =
    profile?.avatarUrl ||
    (user?.user_metadata?.avatar_url as string | undefined) ||
    (user?.user_metadata?.picture as string | undefined) ||
    "";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setProfileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    await signOut();
    window.location.replace("/");
  };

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
            <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary navigation">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`group/nav relative rounded-full px-3.5 py-2 text-xs xl:text-sm font-heading font-bold transition-colors duration-200 ${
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
                    <span className="relative z-10 whitespace-nowrap">{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Right Actions */}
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

              {/* Personalized Customer Profile Dropdown (Replaces generic "Account") */}
              {isLoggedIn ? (
                <div ref={menuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((o) => !o)}
                    aria-expanded={profileMenuOpen}
                    aria-haspopup="menu"
                    className="flex h-10 items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FAF1DE] pl-1.5 pr-3 text-xs font-heading font-extrabold text-[#0F3526] transition hover:bg-[#FFE436] cursor-pointer"
                  >
                    <UserAvatar
                      src={avatarUrl}
                      name={displayName}
                      email={user?.email}
                      size="sm"
                    />
                    <span className="max-w-[96px] truncate hidden sm:inline">
                      {shortName}
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${
                        profileMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {profileMenuOpen && (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 mt-2.5 w-64 overflow-hidden rounded-3xl border-2 border-[#0F3526] bg-[#FFF9EE] p-2 text-[#0F3526] shadow-[6px_6px_0px_#0F3526] z-50"
                      >
                        {/* Top Profile Header */}
                        <div className="flex items-center gap-3 rounded-2xl bg-[#C8FF2E] border border-[#0F3526] p-3 mb-2">
                          <UserAvatar
                            src={avatarUrl}
                            name={displayName}
                            email={user?.email}
                            size="md"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-extrabold">
                              {displayName}
                            </p>
                            <p className="truncate text-[11px] font-medium text-[#0F3526]/70">
                              {user?.email}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-0.5 text-xs font-heading font-bold">
                          <Link
                            href="/account"
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 hover:bg-[#FFE436] transition"
                          >
                            <User className="h-4 w-4" /> My Account
                          </Link>
                          <Link
                            href="/account?tab=orders"
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 hover:bg-[#FFE436] transition"
                          >
                            <Package className="h-4 w-4" /> My Orders
                          </Link>
                          <Link
                            href="/rewards/my-rewards"
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 hover:bg-[#FFE436] transition"
                          >
                            <Trophy className="h-4 w-4 text-[#FF6B1A]" /> My Rewards
                          </Link>
                          <Link
                            href="/studio"
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 hover:bg-[#FFE436] transition"
                          >
                            <Sparkles className="h-4 w-4 text-[#0F3526]" /> Personal Studio
                          </Link>
                          <Link
                            href="/account?tab=profile"
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 hover:bg-[#FFE436] transition"
                          >
                            <Settings className="h-4 w-4" /> Settings
                          </Link>
                          {isAdmin && (
                            <Link
                              href="/admin"
                              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 bg-[#1FE4D4]/40 hover:bg-[#1FE4D4] transition"
                            >
                              <Shield className="h-4 w-4" /> Admin Console
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-rose-700 hover:bg-rose-100 transition cursor-pointer mt-1 border-t border-[#0F3526]/10"
                          >
                            <LogOut className="h-4 w-4" /> Logout
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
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
                className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] text-[#0F3526] lg:hidden cursor-pointer"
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
            className="fixed inset-0 z-40 bg-[#0F3526] funky-dots-light lg:hidden"
          >
            <motion.nav
              initial={{ y: -24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -24, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex h-full flex-col justify-center gap-3 px-8"
              aria-label="Mobile navigation"
            >
              {isLoggedIn && (
                <div className="mb-4 flex items-center gap-3 rounded-2xl border-2 border-[#C8FF2E] bg-[#0A241A] p-3">
                  <UserAvatar
                    src={avatarUrl}
                    name={displayName}
                    email={user?.email}
                    size="lg"
                  />
                  <div>
                    <p className="font-display text-lg font-extrabold text-[#FFF9EE]">
                      {displayName}
                    </p>
                    <p className="text-xs text-[#C8FF2E]">{user?.email}</p>
                  </div>
                </div>
              )}

              {NAV_LINKS.map((link, idx) => (
                <motion.div
                  key={link.href}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: idx * 0.04 }}
                >
                  <Link
                    href={link.href}
                    className="font-display text-3xl font-extrabold tracking-tight text-[#FFF9EE] transition hover:text-[#FFE436]"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}

              <div className="mt-5 flex flex-wrap gap-3 pt-5 border-t-2 border-[#FFF9EE]/20">
                <Link
                  href="/cart"
                  className="rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] px-5 py-2.5 text-sm font-extrabold text-[#0F3526]"
                >
                  View Cart ({totals.totalItems})
                </Link>
                {isLoggedIn ? (
                  <>
                    <Link
                      href="/account"
                      className="rounded-full border-2 border-[#FFF9EE] px-5 py-2.5 text-sm font-bold text-[#FFF9EE]"
                    >
                      My Account
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="rounded-full border-2 border-rose-400 px-5 py-2.5 text-sm font-bold text-rose-300 cursor-pointer"
                    >
                      Logout
                    </button>
                  </>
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
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
