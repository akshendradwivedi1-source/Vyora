# VYORA — Interactive Botanical Energy E-Commerce Platform

A production-quality beverage e-commerce web application built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS v4**, **Three.js / React Three Fiber**, **GSAP (ScrollTrigger)**, **Framer Motion**, **Supabase**, and **Razorpay**.

## Key Features

- **Cinematic 3D Hero & Interactive Showcase** — Procedural brushed-aluminum 330ml slim cans with unique CanvasTexture labels, condensation droplets, orbiting accents, live flavor color-morphing, and a glossy 2D fallback if WebGL is unavailable.
- **Full Storefront & Catalogue** — Search, category filters, sorting, dedicated product detail pages (`/drinks/[slug]`) with 360° 3D can inspection, nutrition facts, pack selector (Single / 4-Pack / 12-Pack), and persistent shopping cart drawer (`/cart`).
- **Editorial Brand Experience** — GSAP ScrollTrigger brand story, botanical ingredients showcase, lifestyle campaign imagery, clearly labelled sample reviews, validated newsletter signup, and contact form.
- **Supabase Auth & Database** — Ready-to-run `supabase/schema.sql` with profiles, products, orders, newsletter subscribers, contact messages, Row Level Security (RLS) policies, and seeded VYORA products.
- **Razorpay Indian Checkout** — Server-side price recalculation, Razorpay order creation, HMAC-SHA256 signature verification, plus a **clearly labelled Demo Checkout mode** whenever Razorpay credentials are not yet configured.
- **Protected Admin Dashboard (`/admin`)** — Sales overview KPIs, add/edit/delete products, inline price & stock updates, order status management, and customer summary.

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only)
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET` (server-only)
   - `ADMIN_EMAILS`

3. **Initialize Supabase Database & Exclusive Owner Admin**
   Run [`supabase/schema.sql`](./supabase/schema.sql) inside your Supabase SQL Editor.
   After `akshendra.dwivedi1@gmail.com` signs up and verifies their email, run:
   ```sql
   update public.profiles set role = 'admin' where lower(email) = 'akshendra.dwivedi1@gmail.com';
   ```

4. **Enable Email OTP (6-Digit Code) & SMTP Delivery in Supabase**
   - In **Supabase Dashboard → Authentication → Providers → Email**, keep Email enabled.
   - In **Authentication → Email Templates → Magic Link / One-Time Password**, include `{{ .Token }}` so users receive a **6-digit numeric OTP code** (and set OTP expiration, e.g., `600` seconds).
   - For reliable real email delivery, configure a verified **Custom SMTP provider** (Resend, Brevo, AWS SES, Postmark) under **Project Settings → Auth → SMTP Settings**.
   - Auth endpoints implemented:
     - `POST /api/auth/otp/send` (rate-limited, 60s cooldown, calls `supabase.auth.signInWithOtp` with `shouldCreateUser: false`)
     - `POST /api/auth/otp/verify` (max 5 failed attempts lockout, calls `supabase.auth.verifyOtp`, verifies owner role server-side)
     - `POST /api/auth/resend-verification` (rate-limited resend for unverified signups)

4. **Run the dev server**
   ```bash
   npm run dev
   ```

5. **Production build**
   ```bash
   npm run build
   npm start
   ```

## Demo Mode Notes

If Supabase or Razorpay keys are omitted, the app runs gracefully in **Demo Mode**:
- Storefront renders the 4 seeded VYORA drinks with full 3D experiences.
- Checkout displays an explicit **Demo Checkout Mode** banner and charges **₹0**.
- Admin dashboard displays an explicit **Demo Admin Preview** banner backed by temporary in-memory storage.
- Once environment variables are provided, live Supabase Auth/RLS and Razorpay signature verification activate automatically.
