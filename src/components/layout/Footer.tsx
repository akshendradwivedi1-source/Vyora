"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";

export function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 1, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 bg-[#0F3526] text-[#FFF9EE] funky-dots-light"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-5">
            <Link href="/" className="group inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] text-[#0F3526] transition-transform duration-300 group-hover:rotate-12 group-hover:scale-105 funky-shadow-sm">
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                  <path d="M12 2L14.9 9.1L22 12L14.9 14.9L12 22L9.1 14.9L2 12L9.1 9.1L12 2Z" />
                </svg>
              </span>
              <span className="font-display text-2xl font-extrabold tracking-[0.14em] text-[#FFF9EE]">
                VYORA
              </span>
            </Link>
            <p className="mt-5 max-w-md text-sm font-medium leading-relaxed text-[#FFF9EE]/75">
              {SITE_CONFIG.description}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <motion.a
                whileHover={{ y: -3, scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="VYORA on Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#FFE436] bg-[#0A241A] text-[#FFE436] transition-colors hover:bg-[#FFE436] hover:text-[#0F3526]"
              >
                <Instagram className="h-4 w-4" />
              </motion.a>
              <motion.a
                whileHover={{ y: -3, scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="VYORA on YouTube"
                className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#1FE4D4] bg-[#0A241A] text-[#1FE4D4] transition-colors hover:bg-[#1FE4D4] hover:text-[#0F3526]"
              >
                <Youtube className="h-4 w-4" />
              </motion.a>
              {SITE_CONFIG.supportEmail && (
                <motion.a
                  whileHover={{ y: -3, scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  href={`mailto:${SITE_CONFIG.supportEmail}`}
                  aria-label="Email VYORA"
                  className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#C8FF2E] bg-[#0A241A] text-[#C8FF2E] transition-colors hover:bg-[#C8FF2E] hover:text-[#0F3526]"
                >
                  <Mail className="h-4 w-4" />
                </motion.a>
              )}
            </div>
          </div>

          {/* Navigation links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.2em] text-[#FFE436]">
                Explore
              </h3>
              <ul className="mt-4 space-y-3 text-sm font-medium text-[#FFF9EE]/85">
                <li><Link href="/drinks" className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-[#C8FF2E]">Our Drinks</Link></li>
                <li><Link href="/story" className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-[#C8FF2E]">Our Story</Link></li>
                <li><Link href="/discover" className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-[#C8FF2E]">Discover Lab</Link></li>
                <li><Link href="/rewards" className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-[#C8FF2E]">Rewards</Link></li>
                <li><Link href="/studio" className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-[#C8FF2E]">Personal Studio</Link></li>
                <li><Link href="/track" className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-[#C8FF2E]">Track Order</Link></li>
                <li><Link href="/contact" className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-[#C8FF2E]">Contact</Link></li>
                <li><Link href="/account" className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-[#C8FF2E]">My Account</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.2em] text-[#FFE436]">
                Policies
              </h3>
              <ul className="mt-4 space-y-3 text-sm font-medium text-[#FFF9EE]/85">
                <li><Link href="/policies/privacy" className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-[#C8FF2E]">Privacy Policy</Link></li>
                <li><Link href="/policies/terms" className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-[#C8FF2E]">Terms &amp; Conditions</Link></li>
                <li><Link href="/policies/shipping" className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-[#C8FF2E]">Shipping Policy</Link></li>
                <li><Link href="/policies/refund" className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-[#C8FF2E]">Refund Policy</Link></li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.2em] text-[#FFE436]">
                Contact
              </h3>
              <ul className="mt-4 space-y-3 text-sm font-medium text-[#FFF9EE]/80">
                {SITE_CONFIG.supportEmail && (
                  <li className="flex items-start gap-2">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C8FF2E]" />
                    <a
                      href={`mailto:${SITE_CONFIG.supportEmail}`}
                      className="break-all hover:text-[#C8FF2E] transition"
                    >
                      {SITE_CONFIG.supportEmail}
                    </a>
                  </li>
                )}
                {SITE_CONFIG.phone && (
                  <li className="flex items-start gap-2">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C8FF2E]" />
                    <a
                      href={`tel:${SITE_CONFIG.phone}`}
                      className="hover:text-[#C8FF2E] transition"
                    >
                      {SITE_CONFIG.phone}
                    </a>
                  </li>
                )}
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8FF2E]" />
                  <span>{SITE_CONFIG.location}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Giant playful footer wordmark */}
        <div className="mt-16 overflow-hidden border-t-2 border-[#FFF9EE]/15 pt-8">
          <div className="font-display select-none text-center text-[17vw] font-extrabold leading-[0.82] tracking-[0.04em] text-[#C8FF2E]/20">
            VYORA
          </div>
          <div className="mt-6 flex flex-col items-center justify-between gap-3 text-xs font-semibold text-[#FFF9EE]/60 sm:flex-row">
            <p>© {new Date().getFullYear()} VYORA Beverage Co. All rights reserved.</p>
            <p>Good Energy · Great Vibes · 100% Recyclable Aluminum</p>
          </div>
        </div>
      </div>
    </motion.footer>
  );
}
