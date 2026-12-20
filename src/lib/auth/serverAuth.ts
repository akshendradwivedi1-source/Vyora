import { isOwnerAdminEmail, isSupabaseConfigured } from "@/lib/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface SessionCheckResult {
  authenticated: boolean;
  emailVerified: boolean;
  isOwner: boolean;
  isAdmin: boolean;
  role: "customer" | "admin" | null;
  userId: string | null;
  email: string | null;
  demoMode: boolean;
}

/**
 * Verifies the authenticated Supabase session strictly on the server.
 * Admin privileges require ALL three conditions:
 *  1. Verified email (user.email_confirmed_at is set)
 *  2. Email matches exclusive owner identity (akshendra.dwivedi1@gmail.com)
 *  3. Profile role in Supabase DB is 'admin'
 */
export async function checkServerSession(): Promise<SessionCheckResult> {
  if (!isSupabaseConfigured()) {
    return {
      authenticated: false,
      emailVerified: false,
      isOwner: false,
      isAdmin: false,
      role: null,
      userId: null,
      email: null,
      demoMode: true,
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      authenticated: false,
      emailVerified: false,
      isOwner: false,
      isAdmin: false,
      role: null,
      userId: null,
      email: null,
      demoMode: true,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      authenticated: false,
      emailVerified: false,
      isOwner: false,
      isAdmin: false,
      role: null,
      userId: null,
      email: null,
      demoMode: false,
    };
  }

  const email = user.email ?? null;
  const emailVerified = Boolean(user.email_confirmed_at);
  const isOwner = isOwnerAdminEmail(email);

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const role: "customer" | "admin" =
    profile?.role === "admin" && isOwner ? "admin" : "customer";

  const isAdmin = emailVerified && isOwner && role === "admin";

  return {
    authenticated: true,
    emailVerified,
    isOwner,
    isAdmin,
    role,
    userId: user.id,
    email,
    demoMode: false,
  };
}
