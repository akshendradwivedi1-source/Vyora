import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";

const POLICIES: Record<string, { title: string; updated: string; sections: { heading: string; body: string }[] }> = {
  privacy: {
    title: "Privacy Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Information We Collect",
        body: "When you place an order, subscribe to our newsletter, or contact us, we collect basic details such as your name, email address, phone number, and Indian shipping address to fulfil orders and support your account.",
      },
      {
        heading: "2. Payments & Security",
        body: "All live card, UPI, and netbanking payments are processed securely through Razorpay. VYORA never stores raw card numbers, CVVs, or UPI PINs on our servers.",
      },
      {
        heading: "3. Data Usage & Control",
        body: "We never sell your personal information. You can request export or deletion of your account data anytime through our Contact page.",
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Product Consumption",
        body: "VYORA beverages contain natural botanical caffeine (140–160mg per 330ml can). Recommended for healthy adults; not recommended for children, pregnant or nursing individuals, or people sensitive to caffeine.",
      },
      {
        heading: "2. Pricing & Availability",
        body: "All prices are listed in Indian Rupees (INR) inclusive of applicable taxes unless otherwise stated. Seasonal flavours and starter packs are subject to stock availability.",
      },
      {
        heading: "3. Intellectual Property",
        body: "The VYORA name, visual identity, can artwork, 3D renders, and copy are owned by VYORA Beverage Co. and may not be reproduced without written consent.",
      },
    ],
  },
  shipping: {
    title: "Shipping Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Delivery Coverage & Fees",
        body: `We ship across 18,000+ Indian PIN codes. Orders of ₹${SITE_CONFIG.freeShippingThresholdInr} or more qualify for FREE standard shipping. Orders below that carry a flat ₹${SITE_CONFIG.flatShippingInr} shipping fee.`,
      },
      {
        heading: "2. Dispatch & Transit Times",
        body: "Orders placed before 2 PM IST on business days are dispatched within 24–48 hours. Metro cities typically arrive in 2–4 days; rest of India in 4–7 business days.",
      },
      {
        heading: "3. Chilled Packaging",
        body: "Cases are packed in reinforced recyclable pulp trays designed to protect aluminum cans from transit dents and leaks.",
      },
    ],
  },
  refund: {
    title: "Refund & Replacement Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Damaged or Leaking Cans",
        body: "If any can arrives damaged, leaking, or incorrect, reach out via our Contact page within 48 hours of delivery with a quick photo and we will send a free replacement or full refund.",
      },
      {
        heading: "2. Consumables Return Policy",
        body: "For food safety reasons, opened or consumed beverage cans cannot be returned. Unopened 12-can cases may be eligible for refund resolution on a case-by-case basis.",
      },
      {
        heading: "3. Refund Timelines",
        body: "Approved refunds are credited back to the original Razorpay payment method within 5–7 business days.",
      },
    ],
  },
};

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();

  return (
    <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-heading font-semibold uppercase tracking-[0.2em] text-white/55 hover:text-[#C8FF2E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </Link>
        <h1 className="mt-6 font-display text-4xl sm:text-5xl font-extrabold text-white">
          {policy.title}
        </h1>
        <p className="mt-2 text-xs text-white/45">Last updated: {policy.updated}</p>

        <div className="mt-10 space-y-6">
          {policy.sections.map((section) => (
            <section
              key={section.heading}
              className="rounded-3xl border border-white/10 bg-[#0D0E15] p-6 sm:p-8"
            >
              <h2 className="font-heading text-lg font-bold text-[#C8FF2E]">
                {section.heading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                {section.body}
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
