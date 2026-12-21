import type { WallpaperCollectionId, WallpaperConfig } from "@/types/studio";

export interface WallpaperCollectionMeta {
  id: WallpaperCollectionId;
  name: string;
  tagline: string;
  previewCss: string;
  textTone: "light" | "dark";
  badge: string;
}

export const WALLPAPER_COLLECTIONS: WallpaperCollectionMeta[] = [
  {
    id: "vyora-signature",
    name: "VYORA Signature",
    tagline: "Cream, lime spark & tropical sunbeams — the classic VYORA vibe.",
    previewCss: "linear-gradient(135deg, #FFF9EE 0%, #C8FF2E 55%, #FFE436 100%)",
    textTone: "dark",
    badge: "Default",
  },
  {
    id: "tropical-paradise",
    name: "Tropical Paradise",
    tagline: "Sun-drenched mango orange, fresh turquoise & palm breeze.",
    previewCss: "linear-gradient(135deg, #1FE4D4 0%, #FFE436 52%, #FF6B1A 100%)",
    textTone: "dark",
    badge: "Tropical",
  },
  {
    id: "funky-pop",
    name: "Funky Pop",
    tagline: "Electric berry pink, citrus lime & bold solar yellow.",
    previewCss: "linear-gradient(135deg, #FF2E88 0%, #FFE436 52%, #C8FF2E 100%)",
    textTone: "dark",
    badge: "Bold",
  },
  {
    id: "floral-dreams",
    name: "Floral Dreams",
    tagline: "Soft cherry blossom pink, warm peach & creamy vanilla.",
    previewCss: "linear-gradient(135deg, #FFB8D9 0%, #FFD6BA 50%, #FFF9EE 100%)",
    textTone: "dark",
    badge: "Aesthetic",
  },
  {
    id: "neon-vibes",
    name: "Neon Vibes",
    tagline: "Deep forest night lit with electric lime & cyber turquoise.",
    previewCss: "linear-gradient(135deg, #0F3526 0%, #0A241A 55%, #1FE4D4 100%)",
    textTone: "light",
    badge: "Night",
  },
  {
    id: "minimal-aesthetic",
    name: "Minimal Aesthetic",
    tagline: "Warm off-white linen & calm botanical sage.",
    previewCss: "linear-gradient(135deg, #FFF9EE 0%, #FAF1DE 55%, #E7F5DC 100%)",
    textTone: "dark",
    badge: "Clean",
  },
];

export const SOLID_SWATCHES = [
  "#FFF9EE",
  "#C8FF2E",
  "#FFE436",
  "#1FE4D4",
  "#FFB8D9",
  "#FFD6BA",
  "#FF6B1A",
  "#0F3526",
];

export const DEFAULT_WALLPAPER: WallpaperConfig = {
  scope: "global",
  pagePath: "*",
  kind: "default",
  themeId: "vyora-signature",
  solidColor: "#FFF9EE",
  gradientCss: WALLPAPER_COLLECTIONS[0].previewCss,
  imageUrl: "",
  fit: "cover",
  zoom: 100,
  posX: 50,
  posY: 50,
  overlayOpacity: 0.12,
};
