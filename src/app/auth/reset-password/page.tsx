"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Loader2, Lock } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/config";
import { useToast } from "@/components/ui/Toast";
import { PasswordInput } from "@/components/auth/PasswordInput";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { pushToast } = useToast();
  const supabaseEnabled = isSupabaseConfigured();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase authentication is not configured yet.");
      return;
    }

    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/\d/.test(password)
    ) {
      setError("Use 8+ characters with uppercase, lowercase, and at least one number.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setDone(true);
    pushToast("Password updated successfully!");
    window.setTimeout(() => router.push("/account"), 1500);
  };

  return (
    <div className="min-h-screen bg-[#07070B] pt-32 pb-24 flex items-center">
      <div className="mx-auto w-full max-w-md px-4">
        <div className="rounded-[32px] border border-white/10 bg-[#0D0E15] p-8 sm:p-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C8FF2E]/15 text-[#C8FF2E]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-white">
            Set a new password
          </h1>
          <p className="mt-1.5 text-sm text-white/60">
            Choose a strong password for your VYORA account.
          </p>

          {!supabaseEnabled && (
            <div className="mt-5 flex items-start gap-2 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-3.5 text-xs text-amber-100">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>Supabase is not configured in this environment.</span>
            </div>
          )}

          {done ? (
            <div className="mt-6 rounded-2xl border border-[#C8FF2E]/35 bg-[#C8FF2E]/10 p-5 text-sm text-white">
              <CheckCircle2 className="h-6 w-6 text-[#C8FF2E]" />
              <p className="mt-2 font-heading font-bold">Password updated</p>
              <p className="mt-1 text-xs text-white/75">
                Redirecting you to your account...
              </p>
            </div>
          ) : (
            <form onSubmit={handleUpdate} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                  New Password
                </label>
                <PasswordInput
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 chars, mixed case + number"
                  className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white focus:border-[#C8FF2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-heading font-bold uppercase tracking-wider text-white/55">
                  Confirm New Password
                </label>
                <PasswordInput
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white focus:border-[#C8FF2E] focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || !supabaseEnabled}
                className="flex w-full items-center justify-center rounded-full bg-[#C8FF2E] py-3.5 font-heading text-sm font-extrabold text-[#070A05] hover:bg-white cursor-pointer disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Update Password"}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-white/50">
            <Link href="/auth/login" className="text-[#C8FF2E] hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
