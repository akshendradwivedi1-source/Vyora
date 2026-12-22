"use client";

import React, { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowRight, Check, Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  getOtpLength,
  isSupabaseConfigured,
  sanitizeRedirectPath,
} from "@/lib/config";
import { useToast } from "@/components/ui/Toast";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { AuthShowcasePanel } from "@/components/auth/AuthShowcasePanel";
import { DancingTeddy } from "@/components/home/DancingTeddy";

function SignupFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = sanitizeRedirectPath(searchParams.get("next"), "/");
  const supabaseEnabled = isSupabaseConfigured();
  const { pushToast } = useToast();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [duplicateEmail, setDuplicateEmail] = useState(false);
  const submittingRef = useRef(false);

  const pwChecks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    match: password.length > 0 && password === confirmPassword,
  };
  const passwordValid =
    pwChecks.length && pwChecks.upper && pwChecks.lower && pwChecks.number;

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || loading) return;
    setError("");
    setDuplicateEmail(false);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase authentication is not configured yet.");
      return;
    }

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!passwordValid) {
      setError(
        "Password must be 8+ characters with uppercase, lowercase, and a number."
      );
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter both fields.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    // Native Supabase signUp() — generates Supabase OTP token & sends via Brevo Custom SMTP.
    // Intentionally NO emailRedirectTo confirmation link.
    const { data, error: authError } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { full_name: cleanName },
      },
    });
    setLoading(false);
    submittingRef.current = false;

    if (authError) {
      const rawMessage = authError.message || "Unable to create account.";
      const msg = rawMessage.toLowerCase();
      if (msg.includes("already registered") || msg.includes("already exists")) {
        setDuplicateEmail(true);
        setError(
          "An account with this email already exists. Please sign in — or if you haven't verified your email yet, send a fresh verification OTP below."
        );
      } else if (msg.includes("error sending confirmation email")) {
        setError(
          `${rawMessage} — Check your Brevo SMTP credentials, sender verification, and daily quota inside Supabase Dashboard → Auth → SMTP Settings.`
        );
      } else if (msg.includes("rate limit")) {
        setError(
          `${rawMessage} — Please wait a minute and try again.`
        );
      } else {
        setError(rawMessage);
      }
      return;
    }

    if (
      data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      setDuplicateEmail(true);
      setError(
        "An account with this email already exists. Please sign in — or if you haven't verified your email yet, send a fresh verification OTP below."
      );
      return;
    }

    if (data.session && data.user?.email_confirmed_at) {
      pushToast("Account created! Welcome to VYORA.");
      window.location.replace(nextPath.startsWith("/auth") ? "/" : nextPath);
      return;
    }

    const otpLength = getOtpLength();
    pushToast(`${otpLength}-digit verification OTP sent to your email!`);
    const params = new URLSearchParams({
      email: cleanEmail,
      purpose: "signup",
      next: nextPath,
    });
    router.push(`/auth/verify-otp?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[#07070B] pt-28 pb-24 flex items-center">
      <div className="mx-auto grid w-full max-w-5xl items-stretch gap-8 px-4 lg:grid-cols-2">
        <AuthShowcasePanel mode="signup" />
        <div className="flex flex-col justify-center rounded-[32px] border border-white/10 bg-[#0D0E15] p-8 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.65)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-heading font-bold uppercase tracking-[0.24em] text-[#C8FF2E]">
                Join the Club
              </span>
              <h1 className="mt-2 font-display text-3xl font-extrabold text-white">
                Create your account
              </h1>
            </div>
            <div className="hidden sm:block -mt-2 shrink-0">
              <DancingTeddy mood="wave" greeting="Join VYORA! 🌸" />
            </div>
          </div>
          <p className="mt-1.5 text-sm text-white/60">
            We’ll send a {getOtpLength()}-digit OTP code via email to verify your account — no confirmation links.
          </p>

          {!supabaseEnabled && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-3.5 text-xs text-amber-100">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>
                Configure Supabase env variables in <code>.env.local</code> to enable account registration and OTP delivery.
              </span>
            </div>
          )}

          <form onSubmit={handleSignup} className="mt-6 space-y-4" noValidate>
            <div>
              <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                Full Name
              </label>
              <input
                required
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Mehta"
                className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white focus:border-[#C8FF2E] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                Email Address
              </label>
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white focus:border-[#C8FF2E] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                Password
              </label>
              <PasswordInput
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white focus:border-[#C8FF2E] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                Confirm Password
              </label>
              <PasswordInput
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white focus:border-[#C8FF2E] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-black/30 p-3 text-[11px]">
              {[
                { ok: pwChecks.length, label: "8+ characters" },
                { ok: pwChecks.upper, label: "Uppercase letter" },
                { ok: pwChecks.lower, label: "Lowercase letter" },
                { ok: pwChecks.number, label: "One number" },
                { ok: pwChecks.match, label: "Passwords match" },
              ].map((rule) => (
                <span
                  key={rule.label}
                  className={`inline-flex items-center gap-1.5 ${
                    rule.ok ? "text-[#C8FF2E]" : "text-white/45"
                  }`}
                >
                  <Check className="h-3 w-3 shrink-0" />
                  {rule.label}
                </span>
              ))}
            </div>

            {error && (
              <div className="space-y-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                <p>{error}</p>
                {duplicateEmail && email && (
                  <button
                    type="button"
                    onClick={async () => {
                      const clean = email.trim().toLowerCase();
                      const res = await fetch("/api/auth/resend-verification", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email: clean }),
                      });
                      const json = await res.json();
                      if (!res.ok) {
                        setDuplicateEmail(false);
                        setError(json.error || "Please sign in with your password.");
                        return;
                      }
                      pushToast("Fresh verification OTP sent!");
                      router.push(
                        `/auth/verify-otp?email=${encodeURIComponent(
                          clean
                        )}&purpose=signup&next=${encodeURIComponent(nextPath)}`
                      );
                    }}
                    className="font-heading font-bold text-[#C8FF2E] underline cursor-pointer"
                  >
                    Unverified account? Resend OTP &amp; verify →
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !supabaseEnabled}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] py-3.5 font-heading text-sm font-extrabold text-[#070A05] transition hover:bg-white cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Create Account &amp; Send OTP <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-white/55">
            Already have an account?{" "}
            <Link
              href={`/auth/login${nextPath !== "/" ? `?next=${encodeURIComponent(nextPath)}` : ""}`}
              className="font-semibold text-[#C8FF2E] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#07070B] pt-32 flex items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#C8FF2E]" />
        </div>
      }
    >
      <SignupFormContent />
    </Suspense>
  );
}
