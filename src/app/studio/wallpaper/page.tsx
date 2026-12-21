"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Globe,
  Image as ImageIcon,
  Layers,
  Loader2,
  Palette,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { useWallpaper } from "@/context/WallpaperContext";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import {
  DEFAULT_WALLPAPER,
  SOLID_SWATCHES,
  WALLPAPER_COLLECTIONS,
} from "@/lib/studio/wallpapers";
import { DancingTeddy } from "@/components/home/DancingTeddy";
import type { WallpaperConfig } from "@/types/studio";

const PAGE_TARGETS = [
  { path: "/", label: "Homepage (/)" },
  { path: "/drinks", label: "Our Drinks (/drinks)" },
  { path: "/story", label: "Our Story (/story)" },
  { path: "/discover", label: "Discover Lab (/discover)" },
  { path: "/rewards", label: "Rewards (/rewards)" },
  { path: "/studio", label: "Personal Studio (/studio)" },
];

export default function WallpaperStudioPage() {
  const { activeWallpaper, applyWallpaper, restoreDefault } = useWallpaper();
  const { user, emailVerified } = useAuth();
  const { pushToast } = useToast();

  const [draft, setDraft] = useState<WallpaperConfig>(() => ({
    ...DEFAULT_WALLPAPER,
    ...activeWallpaper,
    kind: activeWallpaper.kind === "default" ? "theme" : activeWallpaper.kind,
  }));
  const [targetPage, setTargetPage] = useState("/");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUploadWallpaper = async (file: File) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      pushToast("Please upload a JPG, PNG, or WebP image.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      pushToast("Image must be 5MB or smaller.", "error");
      return;
    }

    setUploading(true);
    try {
      if (user && emailVerified) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/studio/upload", { method: "POST", body: fd });
        const json = await res.json();
        if (res.ok && json.imageUrl) {
          setDraft((d) => ({ ...d, kind: "image", imageUrl: json.imageUrl }));
          pushToast("Wallpaper uploaded to Studio!");
          return;
        }
      }
      // Local DataURL preview for guests
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setDraft((d) => ({ ...d, kind: "image", imageUrl: reader.result as string }));
          pushToast("Personal wallpaper ready to preview!");
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploading(false);
    }
  };

  const handleApply = async (scope: "global" | "page") => {
    setSaving(true);
    try {
      await applyWallpaper({
        ...draft,
        scope,
        pagePath: scope === "global" ? "*" : targetPage,
      });
      pushToast(
        scope === "global"
          ? "Wallpaper applied across the entire website! ✨"
          : `Wallpaper applied to ${targetPage}!`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    await restoreDefault();
    setDraft({ ...DEFAULT_WALLPAPER, kind: "theme" });
    pushToast("Restored default VYORA design!");
  };

  const activeThemeMeta = WALLPAPER_COLLECTIONS.find((t) => t.id === draft.themeId);
  const previewBgStyle: React.CSSProperties =
    draft.kind === "solid"
      ? { backgroundColor: draft.solidColor }
      : draft.kind === "gradient"
      ? { background: draft.gradientCss }
      : draft.kind === "image" && draft.imageUrl
      ? {
          backgroundImage: `url("${draft.imageUrl}")`,
          backgroundSize: draft.fit === "contain" ? "contain" : `${draft.zoom}%`,
          backgroundPosition: `${draft.posX}% ${draft.posY}%`,
          backgroundRepeat: "no-repeat",
        }
      : { background: activeThemeMeta?.previewCss || WALLPAPER_COLLECTIONS[0].previewCss };

  return (
    <div className="relative z-10 min-h-screen bg-[#FFF9EE]/95 pt-28 pb-24 text-[#0F3526] funky-dots">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/studio"
          className="inline-flex items-center gap-2 text-xs font-heading font-extrabold uppercase tracking-[0.18em] text-[#0F3526]/70 hover:text-[#0F3526]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Personal Studio
        </Link>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#1FE4D4] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] funky-shadow-sm -rotate-1">
              <Palette className="h-3.5 w-3.5" /> Wallpaper Studio
            </span>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold text-[#0F3526]">
              Personalise Your VYORA Vibe
            </h1>
            <p className="mt-2 text-sm font-medium text-[#0F3526]/75">
              {user && emailVerified
                ? "Preferences sync to your Supabase account."
                : "Guest mode: preferences save in your browser."}
            </p>
          </div>
          <DancingTeddy mood="groove" greeting="Pick your backdrop! 🎨" />
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="space-y-6 lg:col-span-7">
            {/* 6 Curated Collections */}
            <div className="rounded-[32px] border-[3px] border-[#0F3526] bg-white p-6 funky-shadow">
              <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-[#0F3526]">
                <Sparkles className="h-5 w-5 text-[#FF6B1A]" /> VYORA Collections
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {WALLPAPER_COLLECTIONS.map((col) => {
                  const selected = draft.kind === "theme" && draft.themeId === col.id;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          kind: "theme",
                          themeId: col.id,
                          gradientCss: col.previewCss,
                        }))
                      }
                      className={`group flex flex-col overflow-hidden rounded-2xl border-2 border-[#0F3526] text-left transition cursor-pointer ${
                        selected ? "ring-4 ring-[#C8FF2E] funky-shadow-sm" : "hover:-translate-y-0.5"
                      }`}
                    >
                      <div className="h-16 w-full relative" style={{ background: col.previewCss }}>
                        <span className="absolute right-2 top-2 rounded-full border border-[#0F3526] bg-[#FFF9EE] px-2 py-0.5 text-[9px] font-heading font-extrabold uppercase">
                          {col.badge}
                        </span>
                      </div>
                      <div className="p-3 bg-[#FFF9EE]">
                        <p className="font-heading text-xs font-extrabold text-[#0F3526]">
                          {col.name}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[10px] text-[#0F3526]/65">
                          {col.tagline}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Solid Colours & Custom Gradient */}
            <div className="rounded-[32px] border-[3px] border-[#0F3526] bg-white p-6 funky-shadow space-y-5">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#0F3526]">
                  Solid Colours
                </h2>
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  {SOLID_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, kind: "solid", solidColor: hex }))}
                      aria-label={`Select solid color ${hex}`}
                      className={`h-10 w-10 rounded-full border-2 border-[#0F3526] cursor-pointer transition hover:scale-110 ${
                        draft.kind === "solid" && draft.solidColor === hex
                          ? "ring-4 ring-[#0F3526]/30 scale-110"
                          : ""
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <input
                    type="color"
                    value={draft.solidColor}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, kind: "solid", solidColor: e.target.value }))
                    }
                    aria-label="Custom solid colour picker"
                    className="h-10 w-12 cursor-pointer rounded-xl border-2 border-[#0F3526] bg-white p-0.5"
                  />
                </div>
              </div>

              <div>
                <h3 className="font-heading text-sm font-extrabold text-[#0F3526]">
                  Custom Gradient
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[
                    "linear-gradient(135deg, #C8FF2E 0%, #1FE4D4 100%)",
                    "linear-gradient(135deg, #FF6B1A 0%, #FFE436 100%)",
                    "linear-gradient(135deg, #FFB8D9 0%, #1FE4D4 100%)",
                  ].map((grad, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, kind: "gradient", gradientCss: grad }))}
                      className="h-10 w-24 rounded-full border-2 border-[#0F3526] cursor-pointer hover:scale-105 transition"
                      style={{ background: grad }}
                      aria-label={`Gradient preset ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Personal Image Upload & Fit/Zoom/Position */}
            <div className="rounded-[32px] border-[3px] border-[#0F3526] bg-white p-6 funky-shadow space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-[#0F3526]">
                  <ImageIcon className="h-5 w-5 text-[#FF2E88]" /> Upload Personal Wallpaper
                </h2>
                <label className="inline-flex items-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-5 py-2 font-heading text-xs font-extrabold text-[#0F3526] funky-shadow-sm hover:bg-[#C8FF2E] cursor-pointer">
                  {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  {uploading ? "Uploading..." : "Choose Photo"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadWallpaper(f);
                    }}
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 pt-2">
                <label className="text-xs font-heading font-bold">
                  Image Fit
                  <select
                    value={draft.fit}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, fit: e.target.value as "cover" | "contain" }))
                    }
                    className="mt-1 w-full rounded-xl border-2 border-[#0F3526] bg-[#FFF9EE] px-3 py-2 text-xs font-bold"
                  >
                    <option value="cover">Cover (Fill Screen)</option>
                    <option value="contain">Contain (Full Image)</option>
                  </select>
                </label>
                <label className="text-xs font-heading font-bold">
                  Zoom ({draft.zoom}%)
                  <input
                    type="range"
                    min={100}
                    max={200}
                    value={draft.zoom}
                    onChange={(e) => setDraft((d) => ({ ...d, zoom: Number(e.target.value) }))}
                    className="mt-2 w-full accent-[#0F3526]"
                  />
                </label>
                <label className="text-xs font-heading font-bold">
                  Horizontal Position ({draft.posX}%)
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={draft.posX}
                    onChange={(e) => setDraft((d) => ({ ...d, posX: Number(e.target.value) }))}
                    className="mt-2 w-full accent-[#0F3526]"
                  />
                </label>
                <label className="text-xs font-heading font-bold">
                  Readability Scrim ({Math.round(draft.overlayOpacity * 100)}%)
                  <input
                    type="range"
                    min={10}
                    max={65}
                    value={Math.round(draft.overlayOpacity * 100)}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, overlayOpacity: Number(e.target.value) / 100 }))
                    }
                    className="mt-2 w-full accent-[#0F3526]"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Live Preview & Apply Actions */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 space-y-5 rounded-[36px] border-[3px] border-[#0F3526] bg-white p-6 funky-shadow-lg">
              <h2 className="font-display text-xl font-extrabold text-[#0F3526]">
                Live Preview
              </h2>

              <div
                className="relative flex h-64 w-full flex-col justify-between overflow-hidden rounded-[24px] border-2 border-[#0F3526] p-5"
                style={previewBgStyle}
              >
                <div
                  className="pointer-events-none absolute inset-0 bg-[#07070B]"
                  style={{ opacity: draft.overlayOpacity }}
                />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="rounded-full border border-[#0F3526] bg-[#FFF9EE] px-3 py-1 text-[10px] font-heading font-extrabold">
                    VYORA PREVIEW
                  </span>
                  <span className="rounded-full bg-[#C8FF2E] border border-[#0F3526] px-2.5 py-0.5 text-[10px] font-bold">
                    Readable ✓
                  </span>
                </div>
                <div className="relative z-10 rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE]/95 p-4">
                  <p className="font-display text-lg font-extrabold text-[#0F3526]">
                    Good Energy. Great Vibes.
                  </p>
                  <p className="text-xs text-[#0F3526]/75">
                    Text &amp; buttons stay sharp over any wallpaper.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  disabled={saving}
                  onClick={() => handleApply("global")}
                  className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] py-3.5 font-heading text-sm font-extrabold text-[#0F3526] funky-shadow-sm hover:bg-[#FFE436] cursor-pointer"
                >
                  <Globe className="h-4 w-4" />
                  Apply Across Entire Website
                </motion.button>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <select
                    value={targetPage}
                    onChange={(e) => setTargetPage(e.target.value)}
                    aria-label="Target page for wallpaper"
                    className="flex-1 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-2.5 text-xs font-heading font-bold"
                  >
                    {PAGE_TARGETS.map((pt) => (
                      <option key={pt.path} value={pt.path}>
                        {pt.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleApply("page")}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-5 py-2.5 font-heading text-xs font-extrabold text-[#FFE436] hover:bg-[#FF6B1A] hover:text-[#FFF9EE] cursor-pointer"
                  >
                    <Layers className="h-3.5 w-3.5" /> Apply to Page
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#0F3526] bg-white py-3 font-heading text-xs font-extrabold text-[#0F3526] hover:bg-[#FFB8D9] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore Default VYORA Design
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
