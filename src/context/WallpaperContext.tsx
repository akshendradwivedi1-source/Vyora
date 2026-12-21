"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { DEFAULT_WALLPAPER } from "@/lib/studio/wallpapers";
import type { WallpaperConfig } from "@/types/studio";

const LOCAL_KEY = "vyora_wallpapers_v1";

interface WallpaperContextValue {
  activeWallpaper: WallpaperConfig;
  globalWallpaper: WallpaperConfig;
  pageWallpapers: Record<string, WallpaperConfig>;
  applyWallpaper: (config: WallpaperConfig) => Promise<void>;
  restoreDefault: (scope?: "global" | "page", pagePath?: string) => Promise<void>;
  hydrated: boolean;
}

const WallpaperContext = createContext<WallpaperContextValue | null>(null);

export function WallpaperProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, emailVerified } = useAuth();
  const [globalWallpaper, setGlobalWallpaper] = useState<WallpaperConfig>(DEFAULT_WALLPAPER);
  const [pageWallpapers, setPageWallpapers] = useState<Record<string, WallpaperConfig>>({});
  const [hydrated, setHydrated] = useState(false);

  // Load from localStorage first, then sync from Supabase when logged in
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          global?: WallpaperConfig;
          pages?: Record<string, WallpaperConfig>;
        };
        if (parsed.global) setGlobalWallpaper(parsed.global);
        if (parsed.pages) setPageWallpapers(parsed.pages);
      }
    } catch {
      // ignore invalid storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!user || !emailVerified) return;
    fetch("/api/studio/wallpaper")
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data.wallpapers) || data.wallpapers.length === 0) return;
        let nextGlobal: WallpaperConfig | null = null;
        const nextPages: Record<string, WallpaperConfig> = {};
        for (const row of data.wallpapers) {
          const cfg: WallpaperConfig = {
            ...DEFAULT_WALLPAPER,
            ...(row.settings || {}),
            id: row.id,
            scope: row.scope,
            pagePath: row.page_path,
            themeId: row.theme_id,
          };
          if (row.scope === "global") nextGlobal = cfg;
          else nextPages[row.page_path] = cfg;
        }
        if (nextGlobal) setGlobalWallpaper(nextGlobal);
        if (Object.keys(nextPages).length > 0) {
          setPageWallpapers((prev) => ({ ...prev, ...nextPages }));
        }
      })
      .catch(() => {});
  }, [user, emailVerified]);

  const persistLocal = useCallback(
    (g: WallpaperConfig, p: Record<string, WallpaperConfig>) => {
      try {
        window.localStorage.setItem(LOCAL_KEY, JSON.stringify({ global: g, pages: p }));
      } catch {
        // ignore quota issues
      }
    },
    []
  );

  const applyWallpaper = useCallback(
    async (config: WallpaperConfig) => {
      const normalized: WallpaperConfig = {
        ...config,
        pagePath: config.scope === "global" ? "*" : config.pagePath || pathname || "/",
      };

      if (normalized.scope === "global") {
        setGlobalWallpaper(normalized);
        persistLocal(normalized, pageWallpapers);
      } else {
        const nextPages = { ...pageWallpapers, [normalized.pagePath]: normalized };
        setPageWallpapers(nextPages);
        persistLocal(globalWallpaper, nextPages);
      }

      if (user && emailVerified) {
        await fetch("/api/studio/wallpaper", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scope: normalized.scope,
            pagePath: normalized.pagePath,
            themeId: normalized.themeId,
            settings: normalized,
          }),
        }).catch(() => {});
      }
    },
    [globalWallpaper, pageWallpapers, pathname, persistLocal, user, emailVerified]
  );

  const restoreDefault = useCallback(
    async (scope?: "global" | "page", pagePath?: string) => {
      if (scope === "page" && pagePath) {
        const copy = { ...pageWallpapers };
        delete copy[pagePath];
        setPageWallpapers(copy);
        persistLocal(globalWallpaper, copy);
        if (user && emailVerified) {
          await fetch(
            `/api/studio/wallpaper?scope=page&pagePath=${encodeURIComponent(pagePath)}`,
            { method: "DELETE" }
          ).catch(() => {});
        }
        return;
      }

      setGlobalWallpaper(DEFAULT_WALLPAPER);
      setPageWallpapers({});
      persistLocal(DEFAULT_WALLPAPER, {});
      if (user && emailVerified) {
        await fetch("/api/studio/wallpaper", { method: "DELETE" }).catch(() => {});
      }
    },
    [globalWallpaper, pageWallpapers, persistLocal, user, emailVerified]
  );

  const activeWallpaper = useMemo(() => {
    const pageSpecific = pageWallpapers[pathname];
    if (pageSpecific && pageSpecific.kind !== "default") return pageSpecific;
    return globalWallpaper;
  }, [globalWallpaper, pageWallpapers, pathname]);

  return (
    <WallpaperContext.Provider
      value={{
        activeWallpaper,
        globalWallpaper,
        pageWallpapers,
        applyWallpaper,
        restoreDefault,
        hydrated,
      }}
    >
      {children}
    </WallpaperContext.Provider>
  );
}

export function useWallpaper() {
  const ctx = useContext(WallpaperContext);
  if (!ctx) {
    throw new Error("useWallpaper must be used inside WallpaperProvider");
  }
  return ctx;
}
