import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await checkServerSession();

  // Unauthenticated users are redirected to login (when Supabase is active)
  if (!session.demoMode && !session.authenticated) {
    redirect("/auth/login?next=/admin");
  }

  // Strictly enforce verified exclusive owner identity (akshendra.dwivedi1@gmail.com)
  if (!session.isAdmin) {
    return (
      <div className="min-h-screen bg-[#07070B] pt-32 pb-24 flex items-center">
        <div className="mx-auto max-w-md px-4 text-center">
          <div className="rounded-[32px] border border-white/10 bg-[#0D0E15] p-10">
            <ShieldAlert className="mx-auto h-10 w-10 text-rose-400" />
            <h1 className="mt-4 font-display text-3xl font-extrabold text-white">
              Owner Access Only
            </h1>
            <p className="mt-2 text-sm text-white/60">
              {session.demoMode
                ? "Configure Supabase Authentication in .env.local and sign in as the authorized store owner (Password or Email OTP) to access /admin."
                : "403 Forbidden — This administration console belongs exclusively to the verified VYORA owner account."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href={session.authenticated ? "/" : "/auth/login?next=/admin"}
                className="inline-flex rounded-full bg-[#C8FF2E] px-6 py-3 font-heading text-sm font-extrabold text-[#070A05] hover:bg-white transition"
              >
                {session.authenticated ? "Return Home" : "Sign In"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07070B] pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <span className="text-xs font-heading font-bold uppercase tracking-[0.24em] text-[#C8FF2E]">
            Operations Console · Exclusive Owner
          </span>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            VYORA Admin Dashboard
          </h1>
          <p className="mt-2 text-sm text-white/60">
            Manage products, images, inventory, customer orders, and revenue metrics.
          </p>
        </div>

        <AdminDashboardClient />
      </div>
    </div>
  );
}
