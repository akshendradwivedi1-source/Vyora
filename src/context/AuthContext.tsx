"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isOwnerAdminEmail, isSupabaseConfigured } from "@/lib/config";
import type { UserProfile } from "@/types";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  emailVerified: boolean;
  isAdmin: boolean;
  loading: boolean;
  supabaseEnabled: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshSession: () => Promise<Session | null>;
  updateAvatarLocal: (avatarUrl: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabaseEnabled = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(supabaseEnabled);

  const loadProfile = useCallback(async (activeUser: User | null) => {
    if (!activeUser) {
      setProfile(null);
      return;
    }

    const providerAvatar =
      (activeUser.user_metadata?.avatar_url as string | undefined) ||
      (activeUser.user_metadata?.picture as string | undefined) ||
      "";

    const fallbackProfile: UserProfile = {
      id: activeUser.id,
      email: activeUser.email ?? "",
      fullName: activeUser.user_metadata?.full_name ?? "",
      avatarUrl: providerAvatar,
      role: "customer",
    };

    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setProfile(fallbackProfile);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", activeUser.id)
        .maybeSingle();

      if (error || !data) {
        setProfile(fallbackProfile);
        return;
      }

      const isOwner = isOwnerAdminEmail(activeUser.email);
      setProfile({
        id: data.id,
        email: data.email,
        fullName: data.full_name ?? activeUser.user_metadata?.full_name ?? "",
        phone: data.phone ?? "",
        avatarUrl: (data as { avatar_url?: string | null }).avatar_url || providerAvatar,
        role: data.role === "admin" && isOwner ? "admin" : "customer",
        createdAt: data.created_at,
      });
    } catch {
      // Never block or crash auth state if profiles table isn't migrated yet
      setProfile(fallbackProfile);
    }
  }, []);

  useEffect(() => {
    if (!supabaseEnabled) {
      setLoading(false);
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;

    // Safety timer guarantees loading state always resolves (no infinite spinners)
    const safetyTimer = window.setTimeout(() => {
      if (active) setLoading(false);
    }, 3500);

    const applySession = (nextSession: Session | null) => {
      if (!active) return;
      const nextUser = nextSession?.user ?? null;
      setSession(nextSession);
      setUser(nextUser);
      setLoading(false);
      void loadProfile(nextUser);
    };

    // Hydrate initial session cleanly
    supabase.auth
      .getSession()
      .then(({ data }) => {
        applySession(data.session ?? null);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    // Listen to all critical Supabase Auth lifecycle events
    const { data: subscription } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        if (!active) return;
        switch (event) {
          case "INITIAL_SESSION":
          case "SIGNED_IN":
          case "TOKEN_REFRESHED":
          case "USER_UPDATED":
            applySession(nextSession);
            break;
          case "SIGNED_OUT":
            setSession(null);
            setUser(null);
            setProfile(null);
            setLoading(false);
            break;
          default:
            if (nextSession !== undefined) {
              applySession(nextSession);
            }
            break;
        }
      }
    );

    return () => {
      active = false;
      window.clearTimeout(safetyTimer);
      subscription.subscription.unsubscribe();
    };
  }, [supabaseEnabled, loadProfile]);

  const signOut = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    try {
      await supabase?.auth.signOut();
    } finally {
      setSession(null);
      setUser(null);
      setProfile(null);
      setLoading(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      await loadProfile(user);
      return;
    }
    try {
      const { data } = await supabase.auth.getUser();
      const freshUser = data.user ?? user;
      if (data.user) setUser(data.user);
      await loadProfile(freshUser);
    } catch {
      await loadProfile(user);
    }
  }, [loadProfile, user]);

  const updateAvatarLocal = useCallback((avatarUrl: string) => {
    setProfile((prev) => (prev ? { ...prev, avatarUrl } : prev));
    setUser((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        user_metadata: {
          ...(prev.user_metadata || {}),
          avatar_url: avatarUrl || null,
        },
      };
    });
  }, []);

  const refreshSession = useCallback(async (): Promise<Session | null> => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return null;
    try {
      const { data } = await supabase.auth.getSession();
      const nextSession = data.session ?? null;
      const nextUser = nextSession?.user ?? null;
      setSession(nextSession);
      setUser(nextUser);
      setLoading(false);
      if (nextUser) {
        await loadProfile(nextUser);
      }
      return nextSession;
    } catch {
      setLoading(false);
      return null;
    }
  }, [loadProfile]);

  const emailVerified = Boolean(user?.email_confirmed_at);
  const isAdmin = Boolean(
    emailVerified && isOwnerAdminEmail(user?.email) && profile?.role === "admin"
  );

  const value = useMemo(
    () => ({
      user,
      session,
      profile,
      emailVerified,
      isAdmin,
      loading,
      supabaseEnabled,
      signOut,
      refreshProfile,
      refreshSession,
      updateAvatarLocal,
    }),
    [
      user,
      session,
      profile,
      emailVerified,
      isAdmin,
      loading,
      supabaseEnabled,
      signOut,
      refreshProfile,
      refreshSession,
      updateAvatarLocal,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
