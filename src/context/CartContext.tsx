"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { calculateCartTotals } from "@/lib/pricing";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import type { CartItem, Product, ProductPackOption } from "@/types";

const STORAGE_KEY = "vyora_cart_v1";
const PENDING_KEY = "vyora_pending_cart_v1";
const PENDING_TTL_MS = 60 * 60 * 1000; // 1 hour

type PendingCartPayload = {
  item: CartItem;
  createdAt: number;
};

function buildCartItem(
  product: Product,
  pack?: ProductPackOption,
  quantity = 1
): CartItem {
  const chosenPack: ProductPackOption =
    pack ??
    product.packs[0] ?? {
      id: "single",
      label: "Single Can",
      quantity: 1,
      priceInr: product.priceInr,
    };

  return {
    key: `${product.id}:${chosenPack.id}`,
    productId: product.id,
    slug: product.slug,
    name: product.name,
    packId: chosenPack.id,
    packLabel: chosenPack.label,
    cansPerPack: chosenPack.quantity,
    unitPriceInr: chosenPack.priceInr,
    quantity,
    imageUrl: product.imageUrl,
    themePrimary: product.theme.primary,
    themeSecondary: product.theme.secondary,
    themeSurface: product.theme.surface,
  };
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (
    product: Product,
    pack?: ProductPackOption,
    quantity?: number
  ) => boolean;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  totals: ReturnType<typeof calculateCartTotals>;
  hydrated: boolean;
  authPromptOpen: boolean;
  authPromptReason: "cart" | "navbar";
  pendingItemPreview: CartItem | null;
  openAuthPrompt: (reason?: "cart" | "navbar") => void;
  closeAuthPrompt: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, emailVerified, loading: authLoading, supabaseEnabled } = useAuth();
  const { pushToast } = useToast();

  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const [authPromptReason, setAuthPromptReason] = useState<"cart" | "navbar">("navbar");
  const [pendingItemPreview, setPendingItemPreview] = useState<CartItem | null>(null);

  // Prevents duplicate auto-adds during StrictMode re-mounts / auth state events
  const processedPendingRef = useRef<number | null>(null);

  // Load persisted cart & any pending preview on mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
      const savedPending = window.localStorage.getItem(PENDING_KEY);
      if (savedPending) {
        const parsedPending = JSON.parse(savedPending) as PendingCartPayload;
        if (
          parsedPending?.item &&
          Date.now() - Number(parsedPending.createdAt ?? 0) < PENDING_TTL_MS
        ) {
          setPendingItemPreview(parsedPending.item);
        } else {
          window.localStorage.removeItem(PENDING_KEY);
        }
      }
    } catch {
      // Ignore corrupted localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist cart changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  // Automatically add pending guest item right after successful login / OTP verification
  useEffect(() => {
    if (!hydrated || authLoading) return;
    if (!user || !emailVerified) return;

    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(PENDING_KEY);
    } catch {
      return;
    }
    if (!raw) return;

    let parsed: PendingCartPayload | null = null;
    try {
      parsed = JSON.parse(raw) as PendingCartPayload;
    } catch {
      window.localStorage.removeItem(PENDING_KEY);
      return;
    }

    if (!parsed?.item || Date.now() - Number(parsed.createdAt ?? 0) >= PENDING_TTL_MS) {
      window.localStorage.removeItem(PENDING_KEY);
      setPendingItemPreview(null);
      return;
    }

    // Strict idempotency guard: consume pending record once
    if (processedPendingRef.current === parsed.createdAt) return;
    processedPendingRef.current = parsed.createdAt;
    window.localStorage.removeItem(PENDING_KEY);
    setPendingItemPreview(null);
    setAuthPromptOpen(false);

    const pendingItem = parsed.item;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === pendingItem.key);
      if (existing) {
        return prev.map((i) =>
          i.key === pendingItem.key
            ? { ...i, quantity: Math.min(50, i.quantity + pendingItem.quantity) }
            : i
        );
      }
      return [...prev, pendingItem];
    });
    setIsOpen(true);
    pushToast("Product added to your cart!");
  }, [hydrated, authLoading, user, emailVerified, pushToast]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const openAuthPrompt = useCallback((reason: "cart" | "navbar" = "navbar") => {
    setAuthPromptReason(reason);
    setAuthPromptOpen(true);
  }, []);

  const closeAuthPrompt = useCallback(() => {
    setAuthPromptOpen(false);
  }, []);

  const addItem = useCallback(
    (product: Product, pack?: ProductPackOption, quantity = 1): boolean => {
      const nextItem = buildCartItem(product, pack, quantity);

      // Gate Add to Cart for unauthenticated/unverified guests when Supabase is configured
      if (supabaseEnabled && (!user || !emailVerified)) {
        const payload: PendingCartPayload = {
          item: nextItem,
          createdAt: Date.now(),
        };
        try {
          window.localStorage.setItem(PENDING_KEY, JSON.stringify(payload));
        } catch {
          // Ignore quota errors
        }
        processedPendingRef.current = null;
        setPendingItemPreview(nextItem);
        setAuthPromptReason("cart");
        setAuthPromptOpen(true);
        return false;
      }

      setItems((prev) => {
        const existing = prev.find((item) => item.key === nextItem.key);
        if (existing) {
          return prev.map((item) =>
            item.key === nextItem.key
              ? { ...item, quantity: Math.min(50, item.quantity + quantity) }
              : item
          );
        }
        return [...prev, nextItem];
      });
      setIsOpen(true);
      return true;
    },
    [supabaseEnabled, user, emailVerified]
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: Math.min(50, quantity) } : item
      )
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => calculateCartTotals(items), [items]);

  const value = useMemo(
    () => ({
      items,
      isOpen,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      totals,
      hydrated,
      authPromptOpen,
      authPromptReason,
      pendingItemPreview,
      openAuthPrompt,
      closeAuthPrompt,
    }),
    [
      items,
      isOpen,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      totals,
      hydrated,
      authPromptOpen,
      authPromptReason,
      pendingItemPreview,
      openAuthPrompt,
      closeAuthPrompt,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
