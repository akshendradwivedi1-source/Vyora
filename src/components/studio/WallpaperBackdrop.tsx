"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useWallpaper } from "@/context/WallpaperContext";
import { WALLPAPER_COLLECTIONS } from "@/lib/studio/wallpapers";

export function WallpaperBackdrop() {
  const pathname = usePathname();
  const { activeWallpaper } = useWallpaper();

  // Keep admin & auth screens clean and distraction-free
  if (
    activeWallpaper.kind === "default" ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/auth")
  ) {
    return null;
  }

  const theme = WALLPAPER_COLLECTIONS.find((t) => t.id === activeWallpaper.themeId);

  let bgStyle: React.CSSProperties = {};
  if (activeWallpaper.kind === "solid") {
    bgStyle = { backgroundColor: activeWallpaper.solidColor };
  } else if (activeWallpaper.kind === "gradient") {
    bgStyle = { background: activeWallpaper.gradientCss };
  } else if (activeWallpaper.kind === "theme") {
    bgStyle = { background: theme?.previewCss || activeWallpaper.gradientCss };
  } else if (activeWallpaper.kind === "image" && activeWallpaper.imageUrl) {
    bgStyle = {
      backgroundImage: `url("${activeWallpaper.imageUrl}")`,
      backgroundSize:
        activeWallpaper.fit === "contain"
          ? "contain"
          : `${activeWallpaper.zoom}%`,
      backgroundPosition: `${activeWallpaper.posX}% ${activeWallpaper.posY}%`,
      backgroundRepeat: "no-repeat",
    };
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] transition-all duration-500"
      style={bgStyle}
    >
      {/* Readability scrim ensures text & buttons remain crisp and accessible */}
      <div
        className="absolute inset-0 bg-[#07070B]"
        style={{ opacity: Math.min(0.68, Math.max(0.08, activeWallpaper.overlayOpacity)) }}
      />
    </div>
  );
}
