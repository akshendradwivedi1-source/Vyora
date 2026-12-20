"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/config";

export default function ForgotPasswordPage() {
  const supabaseEnabled = isSupabaseConfigured();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured yet.");
      return;
    }

    setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
    });
    setLoading(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-[#07070B] pt-32 pb-24 flex items-center">
      <div className="mx-auto w-full max-w-md px-4">
        <div className="rounded-[32px] border border-white/10 bg-[#0D0E15] p-8 sm:p-10">
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-1.5 text-xs text-white/55 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
          </Link>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-white">
            Reset password
          </h1>
          <p className="mt-2 text-sm text-white/60">
            Enter your account email and we’ll send a secure reset link.
          </p>

          {sent ? (
            <div className="mt-6 rounded-2xl border border-[#C8FF2E]/35 bg-[#C8FF2E]/10 p-5 text-sm text-white">
              <CheckCircle2 className="h-5 w-5 text-[#C8FF2E]" />
              <p className="mt-2 text-xs text-white/80">
                Reset instructions have been sent to <strong>{email}</strong>.
              </p>
            </div>
          ) : (
            <form onSubmit={handleReset} className="mt-6 space-y-4">
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white focus:border-[#C8FF2E] focus:outline-none"
              />
              {error && <p className="text-xs text-rose-300">{error}</p>}
              <button
                type="submit"
                disabled={loading || !supabaseEnabled}
                className="flex w-full items-center justify-center rounded-full bg-[#C8FF2E] py-3.5 font-heading text-sm font-extrabold text-[#070A05] hover:bg-white cursor-pointer disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Reset Link"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
