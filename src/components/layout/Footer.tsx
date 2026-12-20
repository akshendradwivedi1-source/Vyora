import React from "react";
import Link from "next/link";
import { Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";

export function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-[#050508] text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C8FF2E] text-[#070A05]">
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                  <path d="M12 2L14.9 9.1L22 12L14.9 14.9L12 22L9.1 14.9L2 12L9.1 9.1L12 2Z" />
                </svg>
              </span>
              <span className="font-display text-2xl font-extrabold tracking-[0.18em]">
                VYORA
              </span>
            </Link>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-white/60">
              {SITE_CONFIG.description}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="VYORA on Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 transition hover:border-[#C8FF2E] hover:text-[#C8FF2E]"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="VYORA on YouTube"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 transition hover:border-[#C8FF2E] hover:text-[#C8FF2E]"
              >
                <Youtube className="h-4 w-4" />
              </a>
              {SITE_CONFIG.supportEmail && (
                <a
                  href={`mailto:${SITE_CONFIG.supportEmail}`}
                  aria-label="Email VYORA"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 transition hover:border-[#C8FF2E] hover:text-[#C8FF2E]"
                >
                  <Mail className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          {/* Navigation links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-white/45">
                Explore
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-white/75">
                <li><Link href="/drinks" className="hover:text-[#C8FF2E] transition">Our Drinks</Link></li>
                <li><Link href="/story" className="hover:text-[#C8FF2E] transition">Our Story</Link></li>
                <li><Link href="/discover" className="hover:text-[#C8FF2E] transition">Discover Lab</Link></li>
                <li><Link href="/contact" className="hover:text-[#C8FF2E] transition">Contact</Link></li>
                <li><Link href="/account" className="hover:text-[#C8FF2E] transition">My Account</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-white/45">
                Policies
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-white/75">
                <li><Link href="/policies/privacy" className="hover:text-[#C8FF2E] transition">Privacy Policy</Link></li>
                <li><Link href="/policies/terms" className="hover:text-[#C8FF2E] transition">Terms & Conditions</Link></li>
                <li><Link href="/policies/shipping" className="hover:text-[#C8FF2E] transition">Shipping Policy</Link></li>
                <li><Link href="/policies/refund" className="hover:text-[#C8FF2E] transition">Refund Policy</Link></li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-white/45">
                Contact
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-white/70">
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

        {/* Giant faded footer wordmark */}
        <div className="mt-16 overflow-hidden border-t border-white/10 pt-8">
          <div className="font-display select-none text-center text-[17vw] font-extrabold leading-[0.82] tracking-[0.06em] text-white/[0.045]">
            VYORA
          </div>
          <div className="mt-6 flex flex-col items-center justify-between gap-3 text-xs text-white/45 sm:flex-row">
            <p>© {new Date().getFullYear()} VYORA Beverage Co. All rights reserved.</p>
            <p>Crafted in India · 100% Recyclable Aluminum · Zero Added Sugar</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
