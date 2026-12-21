"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Camera,
  Check,
  Copy,
  Download,
  FlipHorizontal,
  Loader2,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Upload,
} from "lucide-react";
import { INITIAL_PRODUCTS } from "@/lib/products";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { DancingTeddy } from "@/components/home/DancingTeddy";
import type { Product } from "@/types";
import type {
  PhotoDesignSettings,
  StudioStickerLayer,
  UserCreation,
} from "@/types/studio";

const LOCAL_CREATIONS_KEY = "vyora_local_creations_v1";

const STICKER_PALETTE = ["🌸", "🦋", "💖", "⭐", "🍋", "🍓", "🥭", "🍍", "✨", "⚡", "🧸", "🌴"];

const INITIAL_DESIGN: PhotoDesignSettings = {
  baseImageDataUrl: "",
  photoZoom: 100,
  photoRotate: 0,
  photoX: 50,
  photoY: 50,
  filter: "none",
  frame: "polaroid",
  caption: "VYORA Vibes ✨",
  layers: [],
};

const FILTER_CSS: Record<PhotoDesignSettings["filter"], string> = {
  none: "none",
  warm: "saturate(1.2) sepia(0.18) brightness(1.04)",
  tropical: "saturate(1.45) contrast(1.06)",
  pop: "contrast(1.18) saturate(1.35)",
  vintage: "sepia(0.32) contrast(0.95) brightness(1.02)",
};

export function PhotoStudioEditor() {
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const { user, emailVerified } = useAuth();
  const { pushToast } = useToast();

  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [design, setDesign] = useState<PhotoDesignSettings>(INITIAL_DESIGN);
  const [history, setHistory] = useState<PhotoDesignSettings[]>([INITIAL_DESIGN]);
  const [histIdx, setHistIdx] = useState(0);

  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [creationName, setCreationName] = useState("My VYORA Moment");
  const [selectedProductId, setSelectedProductId] = useState(INITIAL_PRODUCTS[0]?.id ?? "");
  const [attachToProduct, setAttachToProduct] = useState(true);
  const [textDraft, setTextDraft] = useState("GOOD VIBES");
  const [textColor, setTextColor] = useState("#FFE436");
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(editId);

  // Camera state (never starts automatically!)
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [cameraError, setCameraError] = useState("");
  const [capturedPreview, setCapturedPreview] = useState<string>("");

  // Load live catalogue
  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.products) && d.products.length > 0) {
          setProducts(d.products);
        }
      })
      .catch(() => {});
  }, []);

  // Load creation if ?edit=<id>
  useEffect(() => {
    if (!editId) return;
    const loadFromLocal = () => {
      try {
        const raw = window.localStorage.getItem(LOCAL_CREATIONS_KEY);
        const list: UserCreation[] = raw ? JSON.parse(raw) : [];
        const match = list.find((c) => c.id === editId);
        if (match) {
          setCreationName(match.creationName);
          setSelectedProductId(match.productId || INITIAL_PRODUCTS[0]?.id || "");
          setAttachToProduct(Boolean(match.attachToProduct));
          setDesign({ ...INITIAL_DESIGN, ...match.designSettings });
          setSavedId(match.id);
        }
      } catch {}
    };

    if (user && emailVerified) {
      fetch("/api/studio/creations")
        .then((r) => r.json())
        .then((d) => {
          const match = (d.creations || []).find((c: UserCreation) => c.id === editId);
          if (match) {
            setCreationName(match.creationName);
            setSelectedProductId(match.productId || INITIAL_PRODUCTS[0]?.id || "");
            setAttachToProduct(Boolean(match.attachToProduct));
            setDesign({
              ...INITIAL_DESIGN,
              ...(match.designSettings || {}),
              baseImageDataUrl:
                match.designSettings?.baseImageDataUrl || match.imageUrl || "",
            });
            setSavedId(match.id);
          } else {
            loadFromLocal();
          }
        })
        .catch(loadFromLocal);
    } else {
      loadFromLocal();
    }
  }, [editId, user, emailVerified]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const commitDesign = useCallback(
    (updater: (prev: PhotoDesignSettings) => PhotoDesignSettings) => {
      setDesign((prev) => {
        const next = updater(prev);
        const sliced = history.slice(0, histIdx + 1);
        const updated = [...sliced.slice(-24), next];
        setHistory(updated);
        setHistIdx(updated.length - 1);
        return next;
      });
    },
    [history, histIdx]
  );

  const undo = () => {
    if (histIdx <= 0) return;
    const prevIdx = histIdx - 1;
    setHistIdx(prevIdx);
    setDesign(history[prevIdx]);
  };

  const redo = () => {
    if (histIdx >= history.length - 1) return;
    const nextIdx = histIdx + 1;
    setHistIdx(nextIdx);
    setDesign(history[nextIdx]);
  };

  const startCamera = async (mode: "user" | "environment" = facingMode) => {
    setCameraError("");
    setCapturedPreview("");
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera capture is not supported in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setCameraError("Camera permission was denied or unavailable. You can still upload a photo!");
    }
  };

  const captureFrame = () => {
    const v = videoRef.current;
    if (!v) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth || 960;
    c.height = v.videoHeight || 720;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(v, 0, 0, c.width, c.height);
    setCapturedPreview(c.toDataURL("image/jpeg", 0.92));
  };

  const acceptCapture = () => {
    if (!capturedPreview) return;
    commitDesign((d) => ({ ...d, baseImageDataUrl: capturedPreview }));
    setCapturedPreview("");
    stopCamera();
    pushToast("Photo captured! Now add VYORA cans & stickers ✨");
  };

  const handleUploadPhoto = (file: File) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      pushToast("Only JPG, JPEG, PNG, and WebP images are supported.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      pushToast("Photo must be 5MB or smaller.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        commitDesign((d) => ({ ...d, baseImageDataUrl: reader.result as string }));
        pushToast("Photograph loaded!");
      }
    };
    reader.readAsDataURL(file);
  };

  const addSticker = (emoji: string) => {
    const id = `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    commitDesign((d) => ({
      ...d,
      layers: [
        ...d.layers,
        { id, kind: "emoji", content: emoji, x: 50, y: 46, scale: 1.1, rotation: 0, opacity: 1 },
      ],
    }));
    setSelectedLayerId(id);
  };

  const addTextOverlay = () => {
    if (!textDraft.trim()) return;
    const id = `txt-${Date.now()}`;
    commitDesign((d) => ({
      ...d,
      layers: [
        ...d.layers,
        {
          id,
          kind: "text",
          content: textDraft.trim(),
          x: 50,
          y: 25,
          scale: 1,
          rotation: -3,
          opacity: 1,
          color: textColor,
          shadow: true,
        },
      ],
    }));
    setSelectedLayerId(id);
  };

  const addProductToPhoto = (product: Product) => {
    const id = `prod-${Date.now()}`;
    setSelectedProductId(product.id);
    commitDesign((d) => ({
      ...d,
      layers: [
        ...d.layers,
        {
          id,
          kind: "product",
          content: product.shortName,
          x: 55,
          y: 55,
          scale: 1,
          rotation: 6,
          opacity: 1,
          shadow: true,
          productId: product.id,
          productSlug: product.slug,
          productName: product.name,
          themePrimary: product.theme.primary,
          themeSecondary: product.theme.secondary,
          themeSurface: product.theme.surface,
        },
      ],
    }));
    setSelectedLayerId(id);
    pushToast(`${product.shortName} placed on canvas!`);
  };

  const updateSelectedLayer = (patch: Partial<StudioStickerLayer>) => {
    if (!selectedLayerId) return;
    commitDesign((d) => ({
      ...d,
      layers: d.layers.map((l) => (l.id === selectedLayerId ? { ...l, ...patch } : l)),
    }));
  };

  const moveLayerOrder = (dir: "up" | "down") => {
    if (!selectedLayerId) return;
    commitDesign((d) => {
      const idx = d.layers.findIndex((l) => l.id === selectedLayerId);
      if (idx < 0) return d;
      const target = dir === "up" ? idx + 1 : idx - 1;
      if (target < 0 || target >= d.layers.length) return d;
      const copy = [...d.layers];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return { ...d, layers: copy };
    });
  };

  const renderCompositePng = async (): Promise<string> => {
    const W = 900;
    const H = 900;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d")!;

    // Frame outer background
    ctx.fillStyle = design.frame === "polaroid" ? "#FFF9EE" : "#0F3526";
    ctx.fillRect(0, 0, W, H);

    const pad = design.frame === "polaroid" ? 54 : design.frame === "none" ? 0 : 28;
    const botPad = design.frame === "polaroid" ? 130 : pad;
    const innerW = W - pad * 2;
    const innerH = H - pad - botPad;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, pad, innerW, innerH, 24);
    ctx.clip();

    // Base fill
    ctx.fillStyle = "#FAF1DE";
    ctx.fillRect(pad, pad, innerW, innerH);

    // Draw base photo if present
    if (design.baseImageDataUrl) {
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          ctx.save();
          ctx.filter = FILTER_CSS[design.filter];
          const cx = pad + (innerW * design.photoX) / 100;
          const cy = pad + (innerH * design.photoY) / 100;
          ctx.translate(cx, cy);
          ctx.rotate((design.photoRotate * Math.PI) / 180);
          const scale = (design.photoZoom / 100) * Math.max(innerW / img.width, innerH / img.height);
          ctx.drawImage(
            img,
            (-img.width * scale) / 2,
            (-img.height * scale) / 2,
            img.width * scale,
            img.height * scale
          );
          ctx.restore();
          resolve();
        };
        img.onerror = () => resolve();
        img.src = design.baseImageDataUrl!;
      });
    }

    // Draw layers
    for (const layer of design.layers) {
      ctx.save();
      ctx.globalAlpha = layer.opacity;
      const lx = pad + (innerW * layer.x) / 100;
      const ly = pad + (innerH * layer.y) / 100;
      ctx.translate(lx, ly);
      ctx.rotate((layer.rotation * Math.PI) / 180);
      ctx.scale(layer.scale, layer.scale);

      if (layer.kind === "emoji") {
        ctx.font = "68px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(layer.content, 0, 0);
      } else if (layer.kind === "text") {
        ctx.font = "800 44px 'Syne', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        if (layer.shadow) {
          ctx.shadowColor = "#0F3526";
          ctx.shadowOffsetX = 3;
          ctx.shadowOffsetY = 3;
        }
        ctx.fillStyle = layer.color || "#FFE436";
        ctx.fillText(layer.content, 0, 0);
      } else if (layer.kind === "product") {
        if (layer.shadow) {
          ctx.shadowColor = "rgba(15,53,38,0.45)";
          ctx.shadowBlur = 18;
          ctx.shadowOffsetY = 8;
        }
        const grad = ctx.createLinearGradient(-46, -90, 46, 90);
        grad.addColorStop(0, layer.themePrimary || "#C8FF2E");
        grad.addColorStop(1, layer.themeSecondary || "#1FE4D4");
        ctx.fillStyle = grad;
        ctx.strokeStyle = "#0F3526";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-44, -88, 88, 176, 16);
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = "#0F3526";
        ctx.font = "800 22px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("VYORA", 0, -10);
        ctx.fillStyle = "#FFF9EE";
        ctx.font = "700 13px sans-serif";
        ctx.fillText((layer.content || "").toUpperCase(), 0, 16);
      }
      ctx.restore();
    }

    ctx.restore();

    if (design.frame === "polaroid") {
      ctx.fillStyle = "#0F3526";
      ctx.font = "800 30px 'Syne', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(design.caption || "VYORA Vibes ✨", W / 2, H - 56);
    }

    return canvas.toDataURL("image/png");
  };

  const handleSaveCreation = async (duplicate = false) => {
    setSaving(true);
    try {
      const pngDataUrl = await renderCompositePng();
      const linkedProduct = products.find((p) => p.id === selectedProductId);
      const finalName = duplicate ? `${creationName} (Copy)` : creationName;

      // Save to Supabase if logged in
      if (user && emailVerified) {
        const blob = await (await fetch(pngDataUrl)).blob();
        const file = new File([blob], `vyora-creation-${Date.now()}.png`, { type: "image/png" });
        const fd = new FormData();
        fd.append("file", file);
        const upRes = await fetch("/api/studio/upload", { method: "POST", body: fd });
        const upJson = await upRes.json();

        const method = savedId && !duplicate ? "PATCH" : "POST";
        const res = await fetch("/api/studio/creations", {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: savedId && !duplicate ? savedId : undefined,
            creationName: finalName,
            imageUrl: upJson.imageUrl || pngDataUrl,
            storagePath: upJson.storagePath || null,
            productId: attachToProduct ? linkedProduct?.id || null : null,
            productName: attachToProduct ? linkedProduct?.name || null : null,
            attachToProduct,
            designSettings: design,
          }),
        });
        const json = await res.json();
        if (res.ok && json.creation) {
          setSavedId(json.creation.id);
          pushToast("Creation saved to My Creations! 🌸✨");
          return;
        }
      }

      // Guest / local fallback
      const raw = window.localStorage.getItem(LOCAL_CREATIONS_KEY);
      const list: UserCreation[] = raw ? JSON.parse(raw) : [];
      const newEntry: UserCreation = {
        id: savedId && !duplicate ? savedId : `local-cr-${Date.now()}`,
        creationName: finalName,
        imageUrl: pngDataUrl,
        productId: attachToProduct ? linkedProduct?.id || null : null,
        productName: attachToProduct ? linkedProduct?.name || null : null,
        attachToProduct,
        designSettings: design,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const updated = [newEntry, ...list.filter((c) => c.id !== newEntry.id)];
      window.localStorage.setItem(LOCAL_CREATIONS_KEY, JSON.stringify(updated));
      setSavedId(newEntry.id);
      pushToast("Creation saved locally! Sign in to sync to cloud ✨");
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async () => {
    const png = await renderCompositePng();
    const a = document.createElement("a");
    a.href = png;
    a.download = `${creationName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "vyora-creation"}.png`;
    a.click();
    pushToast("Creation downloaded!");
  };

  const selectedLayer = design.layers.find((l) => l.id === selectedLayerId) || null;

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
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] px-4 py-1 text-[11px] font-heading font-extrabold uppercase tracking-[0.2em] funky-shadow-sm -rotate-1">
              <Camera className="h-3.5 w-3.5" /> Photo Studio
            </span>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold text-[#0F3526]">
              Snap, Style &amp; Add VYORA Cans
            </h1>
          </div>
          <DancingTeddy mood="wave" greeting="Strike a pose! 📸" />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* LEFT: Interactive Canvas Stage */}
          <div className="lg:col-span-7 space-y-4">
            {/* Undo / Redo / Reset bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#0F3526] bg-white px-4 py-2.5 funky-shadow-sm">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={undo}
                  disabled={histIdx <= 0}
                  className="inline-flex items-center gap-1 rounded-full border border-[#0F3526] px-3 py-1 text-xs font-bold disabled:opacity-35 cursor-pointer"
                >
                  <Undo2 className="h-3.5 w-3.5" /> Undo
                </button>
                <button
                  type="button"
                  onClick={redo}
                  disabled={histIdx >= history.length - 1}
                  className="inline-flex items-center gap-1 rounded-full border border-[#0F3526] px-3 py-1 text-xs font-bold disabled:opacity-35 cursor-pointer"
                >
                  <Redo2 className="h-3.5 w-3.5" /> Redo
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  commitDesign(() => INITIAL_DESIGN);
                  setSelectedLayerId(null);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#0F3526] bg-[#FFB8D9] px-3 py-1 text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>

            {/* Live Polaroid / Bordered Composition Stage */}
            <div
              className={`relative mx-auto w-full max-w-[540px] rounded-[28px] border-[3px] border-[#0F3526] transition-all funky-shadow-lg ${
                design.frame === "polaroid"
                  ? "bg-[#FFF9EE] p-5 pb-14"
                  : design.frame === "funky-border"
                  ? "bg-[#C8FF2E] p-4"
                  : design.frame === "blossom-border"
                  ? "bg-[#FFB8D9] p-4"
                  : "bg-white p-1"
              }`}
            >
              <div
                ref={stageRef}
                className="relative aspect-square w-full overflow-hidden rounded-[20px] border-2 border-[#0F3526] bg-[#FAF1DE] select-none"
              >
                {design.baseImageDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={design.baseImageDataUrl}
                    alt="Uploaded studio base"
                    className="h-full w-full object-cover pointer-events-none"
                    style={{
                      filter: FILTER_CSS[design.filter],
                      transform: `scale(${design.photoZoom / 100}) rotate(${design.photoRotate}deg)`,
                      objectPosition: `${design.photoX}% ${design.photoY}%`,
                    }}
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#0F3526]/55">
                    <Camera className="h-10 w-10 mb-2 text-[#FF6B1A]" />
                    <p className="font-display text-lg font-extrabold text-[#0F3526]">
                      Upload or Capture a Photo
                    </p>
                    <p className="mt-1 text-xs">
                      Then place VYORA cans, flowers, stickers &amp; text right here!
                    </p>
                  </div>
                )}

                {/* Draggable / Selectable Layers */}
                {design.layers.map((layer) => {
                  const isSelected = layer.id === selectedLayerId;
                  return (
                    <motion.div
                      key={layer.id}
                      drag
                      dragMomentum={false}
                      onPointerDown={() => setSelectedLayerId(layer.id)}
                      onDragEnd={(_, info) => {
                        if (!stageRef.current) return;
                        const rect = stageRef.current.getBoundingClientRect();
                        const dxPct = (info.offset.x / rect.width) * 100;
                        const dyPct = (info.offset.y / rect.height) * 100;
                        commitDesign((d) => ({
                          ...d,
                          layers: d.layers.map((l) =>
                            l.id === layer.id
                              ? {
                                  ...l,
                                  x: Math.max(5, Math.min(95, l.x + dxPct)),
                                  y: Math.max(5, Math.min(95, l.y + dyPct)),
                                }
                              : l
                          ),
                        }));
                      }}
                      style={{
                        left: `${layer.x}%`,
                        top: `${layer.y}%`,
                        opacity: layer.opacity,
                        transform: `translate(-50%, -50%) scale(${layer.scale}) rotate(${layer.rotation}deg)`,
                      }}
                      className={`absolute cursor-move touch-none ${
                        isSelected ? "ring-2 ring-[#0F3526] ring-offset-2 rounded-xl" : ""
                      }`}
                    >
                      {layer.kind === "emoji" && (
                        <span className="text-4xl sm:text-5xl block">{layer.content}</span>
                      )}
                      {layer.kind === "text" && (
                        <span
                          className="font-display text-2xl sm:text-3xl font-extrabold whitespace-nowrap px-2"
                          style={{
                            color: layer.color || "#FFE436",
                            textShadow: layer.shadow ? "2px 3px 0px #0F3526" : "none",
                          }}
                        >
                          {layer.content}
                        </span>
                      )}
                      {layer.kind === "product" && (
                        <div
                          className="flex h-32 w-16 flex-col items-center justify-center rounded-xl border-2 border-[#0F3526]"
                          style={{
                            background: `linear-gradient(155deg, ${layer.themePrimary || "#C8FF2E"}, ${layer.themeSecondary || "#1FE4D4"})`,
                            boxShadow: layer.shadow ? "4px 6px 14px rgba(15,53,38,0.4)" : "none",
                          }}
                        >
                          <span className="font-display text-xs font-extrabold text-[#0F3526]">
                            VYORA
                          </span>
                          <span className="mt-1 text-[8px] font-heading font-bold uppercase text-[#FFF9EE] text-center px-1">
                            {layer.content}
                          </span>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {design.frame === "polaroid" && (
                <input
                  value={design.caption}
                  onChange={(e) => setDesign((d) => ({ ...d, caption: e.target.value }))}
                  className="mt-4 w-full bg-transparent text-center font-display text-lg font-extrabold text-[#0F3526] focus:outline-none"
                  aria-label="Polaroid caption"
                />
              )}
            </div>

            {/* Camera Modal/Inline Drawer */}
            {cameraOpen && (
              <div className="rounded-[28px] border-[3px] border-[#0F3526] bg-white p-5 funky-shadow space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-extrabold">Live Camera</h3>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = facingMode === "user" ? "environment" : "user";
                        setFacingMode(next);
                        startCamera(next);
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[#0F3526] px-3 py-1 text-xs font-bold cursor-pointer"
                    >
                      <FlipHorizontal className="h-3.5 w-3.5" /> Flip
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="rounded-full border border-[#0F3526] px-3 py-1 text-xs font-bold cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>

                {capturedPreview ? (
                  <div className="space-y-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={capturedPreview} alt="Captured preview" className="w-full rounded-2xl border-2 border-[#0F3526]" />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={acceptCapture}
                        className="flex-1 rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] py-2.5 text-xs font-heading font-extrabold cursor-pointer"
                      >
                        <Check className="inline h-4 w-4 mr-1" /> Accept Photo
                      </button>
                      <button
                        type="button"
                        onClick={() => setCapturedPreview("")}
                        className="rounded-full border-2 border-[#0F3526] px-5 py-2.5 text-xs font-heading font-bold cursor-pointer"
                      >
                        Retake
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full rounded-2xl border-2 border-[#0F3526] bg-black"
                    />
                    <button
                      type="button"
                      onClick={captureFrame}
                      className="w-full rounded-full border-2 border-[#0F3526] bg-[#FFE436] py-3 font-heading text-sm font-extrabold cursor-pointer"
                    >
                      📸 Snap Photograph
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT: Editing Controls & Save */}
          <div className="lg:col-span-5 space-y-5">
            {/* 1. Upload / Capture Photo */}
            <div className="rounded-[28px] border-[3px] border-[#0F3526] bg-white p-5 funky-shadow space-y-3">
              <h2 className="font-display text-lg font-extrabold">1. Your Photograph</h2>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] px-4 py-2.5 font-heading text-xs font-extrabold cursor-pointer hover:bg-[#FFE436]">
                  <Upload className="h-3.5 w-3.5" /> Upload Photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadPhoto(f);
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => startCamera(facingMode)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#1FE4D4] px-4 py-2.5 font-heading text-xs font-extrabold cursor-pointer hover:bg-[#FFE436]"
                >
                  <Camera className="h-3.5 w-3.5" /> Capture Photo
                </button>
              </div>
              {cameraError && (
                <p className="text-xs font-bold text-rose-600">{cameraError}</p>
              )}
              {design.baseImageDataUrl && (
                <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] font-bold">
                  <label>
                    Zoom ({design.photoZoom}%)
                    <input
                      type="range"
                      min={100}
                      max={200}
                      value={design.photoZoom}
                      onChange={(e) =>
                        setDesign((d) => ({ ...d, photoZoom: Number(e.target.value) }))
                      }
                      className="w-full accent-[#0F3526]"
                    />
                  </label>
                  <label>
                    Rotate ({design.photoRotate}°)
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      value={design.photoRotate}
                      onChange={(e) =>
                        setDesign((d) => ({ ...d, photoRotate: Number(e.target.value) }))
                      }
                      className="w-full accent-[#0F3526]"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* 2. Add Actual VYORA Product */}
            <div className="rounded-[28px] border-[3px] border-[#0F3526] bg-white p-5 funky-shadow space-y-3">
              <h2 className="font-display text-lg font-extrabold">2. Add VYORA Product</h2>
              <div className="grid grid-cols-2 gap-2">
                {products.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => addProductToPhoto(p)}
                    className="flex items-center gap-2 rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE] px-3 py-2 text-left text-xs font-heading font-extrabold hover:bg-[#FFE436] cursor-pointer"
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded-full border border-[#0F3526]"
                      style={{ backgroundColor: p.theme.primary }}
                    />
                    <span className="truncate">{p.shortName}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Stickers, Text, Frames & Filters */}
            <div className="rounded-[28px] border-[3px] border-[#0F3526] bg-white p-5 funky-shadow space-y-4">
              <h2 className="font-display text-lg font-extrabold">3. Stickers, Text &amp; Effects</h2>

              <div className="flex flex-wrap gap-1.5">
                {STICKER_PALETTE.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => addSticker(emoji)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#0F3526] bg-[#FFF9EE] text-lg hover:scale-110 hover:bg-[#C8FF2E] cursor-pointer transition"
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  value={textDraft}
                  onChange={(e) => setTextDraft(e.target.value)}
                  placeholder="Sticker text..."
                  className="flex-1 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-2 text-xs font-bold"
                />
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  aria-label="Text color"
                  className="h-9 w-10 rounded-xl border-2 border-[#0F3526] bg-white p-0.5 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={addTextOverlay}
                  className="inline-flex items-center gap-1 rounded-full border-2 border-[#0F3526] bg-[#FFE436] px-4 py-2 text-xs font-heading font-extrabold cursor-pointer"
                >
                  <Type className="h-3.5 w-3.5" /> Add
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={design.frame}
                  onChange={(e) =>
                    setDesign((d) => ({
                      ...d,
                      frame: e.target.value as PhotoDesignSettings["frame"],
                    }))
                  }
                  aria-label="Frame style"
                  className="rounded-xl border-2 border-[#0F3526] bg-[#FFF9EE] px-3 py-2 text-xs font-bold"
                >
                  <option value="polaroid">Polaroid Frame</option>
                  <option value="funky-border">Lime Pop Border</option>
                  <option value="blossom-border">Blossom Pink Border</option>
                  <option value="none">No Border</option>
                </select>
                <select
                  value={design.filter}
                  onChange={(e) =>
                    setDesign((d) => ({
                      ...d,
                      filter: e.target.value as PhotoDesignSettings["filter"],
                    }))
                  }
                  aria-label="Photo filter"
                  className="rounded-xl border-2 border-[#0F3526] bg-[#FFF9EE] px-3 py-2 text-xs font-bold"
                >
                  <option value="none">Filter: Natural</option>
                  <option value="tropical">Filter: Tropical</option>
                  <option value="warm">Filter: Warm Sun</option>
                  <option value="pop">Filter: Funky Pop</option>
                  <option value="vintage">Filter: Vintage</option>
                </select>
              </div>
            </div>

            {/* Selected Layer Controls */}
            {selectedLayer && (
              <div className="rounded-[28px] border-[3px] border-[#0F3526] bg-[#FFE436] p-5 funky-shadow space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-heading text-xs font-extrabold uppercase">
                    Selected: {selectedLayer.content}
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveLayerOrder("up")}
                      aria-label="Bring forward"
                      className="rounded-lg border border-[#0F3526] bg-white p-1.5 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLayerOrder("down")}
                      aria-label="Send backward"
                      className="rounded-lg border border-[#0F3526] bg-white p-1.5 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        commitDesign((d) => ({
                          ...d,
                          layers: d.layers.filter((l) => l.id !== selectedLayer.id),
                        }));
                        setSelectedLayerId(null);
                      }}
                      aria-label="Delete selected layer"
                      className="rounded-lg border border-[#0F3526] bg-rose-500 text-white p-1.5 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[10px] font-bold">
                  <label>
                    Size
                    <input
                      type="range"
                      min={0.5}
                      max={2.2}
                      step={0.1}
                      value={selectedLayer.scale}
                      onChange={(e) => updateSelectedLayer({ scale: Number(e.target.value) })}
                      className="w-full accent-[#0F3526]"
                    />
                  </label>
                  <label>
                    Rotate
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      value={selectedLayer.rotation}
                      onChange={(e) => updateSelectedLayer({ rotation: Number(e.target.value) })}
                      className="w-full accent-[#0F3526]"
                    />
                  </label>
                  <label>
                    Opacity
                    <input
                      type="range"
                      min={0.25}
                      max={1}
                      step={0.05}
                      value={selectedLayer.opacity}
                      onChange={(e) => updateSelectedLayer({ opacity: Number(e.target.value) })}
                      className="w-full accent-[#0F3526]"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* 4. Save My Creation & Connect to Product */}
            <div className="rounded-[28px] border-[3px] border-[#0F3526] bg-[#C8FF2E] p-5 funky-shadow space-y-3">
              <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">
                <Sparkles className="h-5 w-5" /> 4. Save My Creation
              </h2>
              <input
                value={creationName}
                onChange={(e) => setCreationName(e.target.value)}
                placeholder="Name your creation..."
                className="w-full rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-2.5 text-sm font-bold"
              />

              <label className="flex items-start gap-2.5 rounded-2xl border-2 border-[#0F3526] bg-[#FFF9EE] p-3 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={attachToProduct}
                  onChange={(e) => setAttachToProduct(e.target.checked)}
                  className="mt-0.5 accent-[#0F3526]"
                />
                <span>
                  <strong>Add This Creation to My Product</strong> — links this photo with{" "}
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    className="rounded border border-[#0F3526] bg-white px-2 py-0.5 font-bold"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.shortName}
                      </option>
                    ))}
                  </select>
                  . Attaches your saved creation as a personal order memory without changing product pricing or physical can manufacturing.
                </span>
              </label>

              <div className="flex flex-wrap gap-2 pt-1">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveCreation(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#0F3526] bg-[#0F3526] px-5 py-3 font-heading text-xs sm:text-sm font-extrabold text-[#FFE436] cursor-pointer hover:bg-[#FF6B1A] hover:text-[#FFF9EE]"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save My Creation
                </motion.button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-3 font-heading text-xs font-extrabold cursor-pointer hover:bg-[#FFE436]"
                >
                  <Download className="h-4 w-4" /> PNG
                </button>
                {savedId && (
                  <button
                    type="button"
                    onClick={() => handleSaveCreation(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0F3526] bg-[#FFF9EE] px-4 py-3 font-heading text-xs font-extrabold cursor-pointer hover:bg-[#1FE4D4]"
                    aria-label="Duplicate creation"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
