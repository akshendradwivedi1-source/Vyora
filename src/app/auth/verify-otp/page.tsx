"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { getOtpLength, sanitizeRedirectPath } from "@/lib/config";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { OtpInput } from "@/components/auth/OtpInput";

const DEFAULT_COOLDOWN = 60;

function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, emailVerified, loading: authLoading, refreshSession } = useAuth();
  const { pushToast } = useToast();

  const otpLength = getOtpLength();
  const email = (searchParams.get("email") || "").trim().toLowerCase();
  const purpose = searchParams.get("purpose") === "signup" ? "signup" : "email";
  const nextPath = sanitizeRedirectPath(searchParams.get("next"), "/");

  const [otpCode, setOtpCode] = useState("");
  const [cooldown, setCooldown] = useState(DEFAULT_COOLDOWN);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const submittingRef = useRef(false);
  const [otpExpired, setOtpExpired] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState(
    purpose === "signup"
      ? `Enter the ${otpLength}-digit verification code sent to your email to activate your account.`
      : `Enter the ${otpLength}-digit one-time passcode sent to your email to sign in.`
  );

  useEffect(() => {
    if (!authLoading && user && emailVerified) {
      const dest = nextPath.startsWith("/auth") ? "/" : nextPath || "/";
      window.location.replace(dest);
    }
  }, [authLoading, user, emailVerified, nextPath]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || verifying) return;
    setError("");

    if (!email) {
      setError("Missing email address. Please start again.");
      return;
    }
    if (!new RegExp(`^\\d{${otpLength}}$`).test(otpCode)) {
      setError(`Please enter all ${otpLength} digits of your verification code.`);
      return;
    }

    submittingRef.current = true;
    setVerifying(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          token: otpCode,
          purpose,
          next: nextPath,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.ok || !data.sessionValid) {
        setOtpExpired(Boolean(data.expired));
        setError(
          data.error ||
            `Invalid or expired ${otpLength}-digit code. Please double-check and try again.`
        );
        setVerifying(false);
        submittingRef.current = false;
        return;
      }

      // Sync AuthContext cleanly with a timeout so nothing can ever stall navigation
      try {
        await Promise.race([
          refreshSession(),
          new Promise((resolve) => window.setTimeout(resolve, 1800)),
        ]);
      } catch {
        // Hard redirect below will re-hydrate AuthProvider directly from SSR cookies
      }

      const destination =
        typeof data.redirectTo === "string" && !data.redirectTo.startsWith("/auth")
          ? data.redirectTo
          : nextPath.startsWith("/auth")
          ? "/"
          : nextPath || "/";

      pushToast(
        purpose === "signup"
          ? "Email verified! Welcome to VYORA."
          : "Signed in successfully!"
      );

      // Full navigation ensures fresh Supabase SSR cookies are sent cleanly to middleware & dashboard
      window.location.replace(destination);
    } catch {
      setError("Network error during verification. Please try again.");
      setVerifying(false);
      submittingRef.current = false;
    }
  };

  const handleResend = async () => {
    if (!email || cooldown > 0 || resending) return;
    setError("");
    setOtpExpired(false);
    setResending(true);

    try {
      const endpoint =
        purpose === "signup"
          ? "/api/auth/resend-verification"
          : "/api/auth/otp/send";

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Unable to resend OTP right now.");
        if (typeof data.retryAfterSeconds === "number" && data.retryAfterSeconds > 0) {
          setCooldown(data.retryAfterSeconds);
        }
        return;
      }

      // Clear previous code so user never accidentally submits an old invalidated OTP
      setOtpCode("");
      setCooldown(data.cooldownSeconds ?? DEFAULT_COOLDOWN);
      setInfo(
        `A fresh ${otpLength}-digit OTP code has been sent. Please use only the latest email.`
      );
      pushToast(`New ${otpLength}-digit OTP sent!`);
    } catch {
      setError("Network error while resending OTP. Please try again.");
    } finally {
      setResending(false);
    }
  };

  const backHref =
    purpose === "signup"
      ? `/auth/signup${nextPath !== "/" ? `?next=${encodeURIComponent(nextPath)}` : ""}`
      : `/auth/login${nextPath !== "/" ? `?next=${encodeURIComponent(nextPath)}` : ""}`;

  return (
    <div className="min-h-screen bg-[#07070B] pt-28 pb-24 flex items-center">
      <div className="mx-auto w-full max-w-lg px-4">
        <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[#0D0E15] p-6 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.65)]">
          <div className="pointer-events-none absolute -top-24 -left-24 h-48 w-48 rounded-full bg-[#00E5FF]/15 blur-3xl" />

          <div className="relative z-10">
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-white/55 hover:text-[#C8FF2E] transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {purpose === "signup" ? "Back to Registration" : "Change Email"}
            </Link>

            <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C8FF2E]/15 text-[#C8FF2E]">
              <KeyRound className="h-5 w-5" />
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold text-white">
              Verify your OTP
            </h1>
            <p className="mt-1.5 text-sm text-white/60">
              {otpLength}-digit verification code sent to{" "}
              <strong className="text-white break-all">{email || "your email"}</strong>
            </p>

            {!email ? (
              <div className="mt-6 rounded-2xl border border-amber-400/35 bg-amber-400/10 p-5 text-sm text-amber-100">
                <p className="font-semibold">No email address specified.</p>
                <Link
                  href="/auth/login"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#C8FF2E] hover:underline"
                >
                  Return to Sign In <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <form onSubmit={handleVerify} className="mt-6 space-y-5">
                <div>
                  <label className="mb-2.5 block text-center text-xs font-heading font-bold uppercase tracking-[0.22em] text-white/60">
                    Enter {otpLength}-Digit Code
                  </label>
                  <OtpInput
                    length={otpLength}
                    value={otpCode}
                    onChange={(val) => {
                      setOtpCode(val);
                      if (error) setError("");
                    }}
                    disabled={verifying}
                    hasError={Boolean(error)}
                  />
                  <p className="mt-2.5 text-center text-[11px] text-white/40">
                    Tip: You can paste the entire {otpLength}-digit code directly into the first box.
                  </p>
                </div>

                {info && !error && (
                  <p className="flex items-start justify-center gap-2 rounded-xl border border-[#C8FF2E]/25 bg-[#C8FF2E]/[0.07] px-3.5 py-2.5 text-center text-xs text-[#C8FF2E]">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{info}</span>
                  </p>
                )}

                {error && (
                  <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-center text-xs text-rose-200">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={verifying || otpCode.length !== otpLength}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] py-3.5 font-heading text-sm font-extrabold text-[#070A05] transition hover:bg-white cursor-pointer disabled:opacity-50"
                >
                  {verifying ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Verifying OTP...
                    </>
                  ) : (
                    <>
                      Verify OTP <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="text-white/50">
                    {otpExpired ? "Code expired." : "Didn’t get the code?"}
                  </span>
                  <button
                    type="button"
                    disabled={cooldown > 0 || resending}
                    onClick={handleResend}
                    className="inline-flex items-center gap-1.5 font-heading font-bold text-[#C8FF2E] transition hover:text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`}
                    />
                    {cooldown > 0 ? `Resend OTP in ${cooldown}s` : "Resend OTP"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#07070B] pt-32 flex items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#C8FF2E]" />
        </div>
      }
    >
      <VerifyOtpContent />
    </Suspense>
  );
}
