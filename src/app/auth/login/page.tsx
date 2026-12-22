"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  getOtpLength,
  isOwnerAdminEmail,
  isSupabaseConfigured,
  sanitizeRedirectPath,
} from "@/lib/config";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { OtpInput } from "@/components/auth/OtpInput";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { AuthShowcasePanel } from "@/components/auth/AuthShowcasePanel";
import { DancingTeddy } from "@/components/home/DancingTeddy";

type LoginMethod = "password" | "otp";
type OtpStep = "email" | "verify";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession } = useAuth();
  const { pushToast } = useToast();
  const supabaseEnabled = isSupabaseConfigured();

  const otpLength = getOtpLength();
  const nextPath = sanitizeRedirectPath(searchParams.get("next"), "/");

  const [method, setMethod] = useState<LoginMethod>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // OTP flow state
  const [otpStep, setOtpStep] = useState<OtpStep>("email");
  const [otpCode, setOtpCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [otpExpired, setOtpExpired] = useState(false);

  // Shared feedback state
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const switchMethod = (nextMethod: LoginMethod) => {
    setMethod(nextMethod);
    setError("");
    setSuccessMsg("");
    setOtpExpired(false);
  };

  const [needsVerify, setNeedsVerify] = useState(false);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setNeedsVerify(false);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(
        "Supabase Authentication is not configured yet. Copy .env.example to .env.local and add your Supabase credentials."
      );
      return;
    }

    setLoading(true);
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    setLoading(false);

    if (authError || !data.user) {
      const msg = (authError?.message || "").toLowerCase();
      if (msg.includes("email not confirmed")) {
        setNeedsVerify(true);
        setError("Your email is not verified yet. Enter a 6-digit OTP code to activate your account.");
      } else {
        setError(authError?.message || "Invalid email or password.");
      }
      return;
    }

    if (!data.user.email_confirmed_at) {
      setNeedsVerify(true);
      setError(`Your email is not verified yet. Enter the ${otpLength}-digit OTP code to activate your account.`);
      await supabase.auth.signOut();
      return;
    }

    await refreshSession();

    let profileRole: string | null = null;
    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();
      profileRole = profile?.role ?? null;
    } catch {
      profileRole = null;
    }

    const isAdmin =
      isOwnerAdminEmail(data.user.email) && profileRole === "admin";

    let destination = nextPath;
    if (nextPath.startsWith("/admin") && !isAdmin) {
      destination = "/account";
    } else if (nextPath === "/account" && isAdmin) {
      destination = "/admin";
    } else if (nextPath.startsWith("/auth")) {
      destination = "/";
    }

    pushToast("Welcome back to VYORA!");
    window.location.replace(destination);
  };

  const sendOtpRequest = async (isResend = false) => {
    setError("");
    setSuccessMsg("");
    setOtpExpired(false);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid registered email address.");
      return;
    }

    if (isResend) {
      setResending(true);
    } else {
      setLoading(true);
    }

    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Unable to send OTP right now.");
        if (typeof data.retryAfterSeconds === "number" && data.retryAfterSeconds > 0) {
          setCooldown(data.retryAfterSeconds);
        }
        return;
      }

      setCooldown(data.cooldownSeconds ?? 60);
      pushToast(isResend ? "New OTP sent!" : "6-digit OTP sent to your email.");
      if (!isResend) {
        const params = new URLSearchParams({
          email: trimmedEmail,
          purpose: "email",
          next: nextPath,
        });
        router.push(`/auth/verify-otp?${params.toString()}`);
        return;
      }
      setOtpStep("verify");
      setOtpCode("");
      setSuccessMsg("A fresh 6-digit code has been sent to your email.");
    } catch {
      setError("Network error while sending OTP. Please try again.");
    } finally {
      setLoading(false);
      setResending(false);
    }
  };

  const handleSendOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendOtpRequest(false);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!new RegExp(`^\\d{${otpLength}}$`).test(otpCode)) {
      setError(`Please enter all ${otpLength} digits of your verification code.`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          token: otpCode,
          next: nextPath,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.ok || !data.sessionValid) {
        setOtpExpired(Boolean(data.expired));
        setError(data.error || "Invalid or expired OTP code.");
        setLoading(false);
        return;
      }

      try {
        await Promise.race([
          refreshSession(),
          new Promise((resolve) => window.setTimeout(resolve, 1800)),
        ]);
      } catch {
        // Hard redirect below re-hydrates AuthProvider from SSR cookies
      }
      pushToast("Verified! Welcome back to VYORA.");
      window.location.replace(
        typeof data.redirectTo === "string" && !data.redirectTo.startsWith("/auth")
          ? data.redirectTo
          : nextPath.startsWith("/auth")
          ? "/"
          : nextPath || "/"
      );
      return;
    } catch {
      setError("Network error during verification. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07070B] pt-28 pb-24 flex items-center">
      <div className="mx-auto grid w-full max-w-5xl items-stretch gap-8 px-4 lg:grid-cols-2">
        <AuthShowcasePanel mode="login" />
        <div className="relative flex flex-col justify-center overflow-hidden rounded-[32px] border border-white/10 bg-[#0D0E15] p-7 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.65)]">
          {/* Subtle ambient lime/cyan glow */}
          <div className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-[#C8FF2E]/15 blur-3xl" />

          <div className="relative z-10">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-heading font-bold uppercase tracking-[0.24em] text-[#C8FF2E]">
                  <ShieldCheck className="h-3.5 w-3.5" /> Member Access
                </span>
                <h1 className="mt-2 font-display text-3xl font-extrabold text-white">
                  Sign in to VYORA
                </h1>
              </div>
              <div className="hidden sm:block -mt-2 shrink-0">
                <DancingTeddy mood="wave" greeting="Welcome back! 🧸" />
              </div>
            </div>
            <p className="mt-1.5 text-sm text-white/60">
              {nextPath === "/checkout"
                ? "Sign in to complete your checkout. Your cart is safely saved."
                : `Choose password or instant ${otpLength}-digit Email OTP.`}
            </p>

            {/* Visually attractive method toggle */}
            <div
              className="mt-6 grid grid-cols-2 rounded-full border border-white/10 bg-black/50 p-1"
              role="tablist"
              aria-label="Login method"
            >
              {[
                { id: "password", label: "Password", icon: Lock },
                { id: "otp", label: "Email OTP", icon: KeyRound },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = method === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchMethod(tab.id as LoginMethod)}
                    className={`relative flex items-center justify-center gap-2 rounded-full py-2.5 text-xs font-heading font-bold transition-colors cursor-pointer ${
                      active ? "text-[#070A05]" : "text-white/65 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="vyora-login-method-pill"
                        className="absolute inset-0 rounded-full bg-[#C8FF2E] shadow-[0_0_24px_rgba(200,255,46,0.35)]"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {!supabaseEnabled && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-400/35 bg-amber-400/10 p-3.5 text-xs text-amber-100">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>
                  Supabase keys aren’t configured yet. Copy <code>.env.example</code> to{" "}
                  <code>.env.local</code> and add your Supabase URL, keys, and SMTP config to enable live Password &amp; Email OTP delivery.
                </span>
              </div>
            )}

            <AnimatePresence mode="wait">
              {method === "password" ? (
                <motion.form
                  key="password-form"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handlePasswordLogin}
                  className="mt-6 space-y-4"
                >
                  <div>
                    <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                      Email
                    </label>
                    <input
                      required
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                        Password
                      </label>
                      <Link
                        href="/auth/forgot-password"
                        className="text-xs text-[#C8FF2E] hover:underline"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <PasswordInput
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <div className="space-y-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                      <p>{error}</p>
                      {needsVerify && email && (
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch("/api/auth/resend-verification", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ email: email.trim().toLowerCase() }),
                            }).catch(() => {});
                            router.push(
                              `/auth/verify-otp?email=${encodeURIComponent(
                                email.trim().toLowerCase()
                              )}&purpose=signup&next=${encodeURIComponent(nextPath)}`
                            );
                          }}
                          className="font-heading font-bold text-[#C8FF2E] underline cursor-pointer"
                        >
                          Verify email with 6-digit OTP →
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
                        Sign In <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </motion.form>
              ) : otpStep === "email" ? (
                <motion.form
                  key="otp-email-step"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleSendOtpSubmit}
                  className="mt-6 space-y-4"
                >
                  <div>
                    <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                      Registered Email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                      <input
                        required
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="w-full rounded-2xl border border-white/15 bg-black/40 pl-11 pr-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8FF2E] focus:outline-none"
                      />
                    </div>
                    <p className="mt-2 text-[11px] text-white/45">
                      We’ll send a time-limited {otpLength}-digit code via Supabase Authentication. No password required.
                    </p>
                  </div>

                  {error && (
                    <div className="space-y-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                      <p>{error}</p>
                      {needsVerify && email && (
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch("/api/auth/resend-verification", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ email: email.trim().toLowerCase() }),
                            }).catch(() => {});
                            router.push(
                              `/auth/verify-otp?email=${encodeURIComponent(
                                email.trim().toLowerCase()
                              )}&purpose=signup&next=${encodeURIComponent(nextPath)}`
                            );
                          }}
                          className="font-heading font-bold text-[#C8FF2E] underline cursor-pointer"
                        >
                          Verify email with 6-digit OTP →
                        </button>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || !supabaseEnabled || cooldown > 0}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] py-3.5 font-heading text-sm font-extrabold text-[#070A05] transition hover:bg-white cursor-pointer disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Sending OTP...
                      </>
                    ) : cooldown > 0 ? (
                      `Wait ${cooldown}s to resend`
                    ) : (
                      <>
                        Send OTP <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </motion.form>
              ) : (
                <motion.form
                  key="otp-verify-step"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleVerifyOtp}
                  className="mt-6 space-y-5"
                >
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-black/40 px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-heading uppercase tracking-[0.18em] text-white/45">
                        Code sent to
                      </p>
                      <p className="truncate text-sm font-semibold text-white">
                        {email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpStep("email");
                        setOtpCode("");
                        setError("");
                        setSuccessMsg("");
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-[#C8FF2E] hover:bg-white/10 cursor-pointer"
                    >
                      <ArrowLeft className="h-3 w-3" /> Change
                    </button>
                  </div>

                  <div>
                    <label className="mb-2.5 block text-center text-xs font-heading font-bold uppercase tracking-[0.2em] text-white/60">
                      Enter {otpLength}-Digit OTP
                    </label>
                    <OtpInput
                      length={otpLength}
                      value={otpCode}
                      onChange={(val) => {
                        setOtpCode(val);
                        if (error) setError("");
                      }}
                      disabled={loading}
                      hasError={Boolean(error)}
                    />
                  </div>

                  {successMsg && !error && (
                    <p className="flex items-center justify-center gap-1.5 rounded-xl border border-[#C8FF2E]/30 bg-[#C8FF2E]/10 px-3.5 py-2.5 text-center text-xs text-[#C8FF2E]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      {successMsg}
                    </p>
                  )}

                  {error && (
                    <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-center text-xs text-rose-200">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading || otpCode.length !== otpLength}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] py-3.5 font-heading text-sm font-extrabold text-[#070A05] transition hover:bg-white cursor-pointer disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Verifying...
                      </>
                    ) : (
                      <>
                        Verify &amp; Login <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="text-white/50">
                      {otpExpired ? "Code expired." : "Didn’t receive it?"}
                    </span>
                    <button
                      type="button"
                      disabled={cooldown > 0 || resending}
                      onClick={() => sendOtpRequest(true)}
                      className="inline-flex items-center gap-1.5 font-heading font-bold text-[#C8FF2E] transition hover:text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`} />
                      {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            <p className="mt-7 text-center text-xs text-white/55">
              New to VYORA?{" "}
              <Link
                href={`/auth/signup${nextPath !== "/" ? `?next=${encodeURIComponent(nextPath)}` : ""}`}
                className="font-semibold text-[#C8FF2E] hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#07070B] pt-32 flex items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#C8FF2E]" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
