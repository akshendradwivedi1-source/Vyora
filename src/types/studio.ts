export type WallpaperCollectionId =
  | "tropical-paradise"
  | "funky-pop"
  | "floral-dreams"
  | "neon-vibes"
  | "minimal-aesthetic"
  | "vyora-signature";

export interface WallpaperConfig {
  id?: string;
  scope: "global" | "page";
  pagePath: string; // "*" for global, or specific route like "/drinks"
  kind: "default" | "theme" | "solid" | "gradient" | "image";
  themeId: WallpaperCollectionId;
  solidColor: string;
  gradientCss: string;
  imageUrl: string;
  fit: "cover" | "contain";
  zoom: number; // 100 - 200
  posX: number; // 0 - 100
  posY: number; // 0 - 100
  overlayOpacity: number; // 0 - 0.7
}

export interface StudioStickerLayer {
  id: string;
  kind: "emoji" | "text" | "product";
  content: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  scale: number; // 0.4..2.5
  rotation: number; // -180..180
  opacity: number; // 0.2..1
  color?: string;
  shadow?: boolean;
  productId?: string;
  productSlug?: string;
  productName?: string;
  themePrimary?: string;
  themeSecondary?: string;
  themeSurface?: string;
}

export interface PhotoDesignSettings {
  baseImageDataUrl?: string;
  photoZoom: number;
  photoRotate: number;
  photoX: number;
  photoY: number;
  filter: "none" | "warm" | "tropical" | "pop" | "vintage";
  frame: "none" | "polaroid" | "funky-border" | "blossom-border";
  caption: string;
  layers: StudioStickerLayer[];
}

export interface UserCreation {
  id: string;
  userId?: string | null;
  creationName: string;
  imageUrl: string;
  storagePath?: string | null;
  productId?: string | null;
  productName?: string | null;
  attachToProduct: boolean;
  designSettings: PhotoDesignSettings;
  createdAt: string;
  updatedAt: string;
}
