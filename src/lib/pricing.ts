import { SITE_CONFIG } from "@/lib/config";
import type { CartItem } from "@/types";

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateCartTotals(items: CartItem[]) {
  const subtotalInr = items.reduce(
    (sum, item) => sum + item.unitPriceInr * item.quantity,
    0
  );
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalCans = items.reduce(
    (sum, item) => sum + item.cansPerPack * item.quantity,
    0
  );
  const qualifiesForFreeShipping =
    subtotalInr >= SITE_CONFIG.freeShippingThresholdInr || subtotalInr === 0;
  const shippingInr = qualifiesForFreeShipping ? 0 : SITE_CONFIG.flatShippingInr;
  const freeShippingRemainingInr = Math.max(
    0,
    SITE_CONFIG.freeShippingThresholdInr - subtotalInr
  );
  const freeShippingProgress = Math.min(
    100,
    (subtotalInr / SITE_CONFIG.freeShippingThresholdInr) * 100
  );
  const totalInr = subtotalInr + shippingInr;

  return {
    subtotalInr,
    shippingInr,
    totalInr,
    totalItems,
    totalCans,
    qualifiesForFreeShipping,
    freeShippingRemainingInr,
    freeShippingProgress,
  };
}
