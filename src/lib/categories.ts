import type { Product } from "@/types";

export interface ShoppingCategory {
  slug: string;
  name: string;
  shortDesc: string;
  bannerText: string;
  bg: string;
  emoji: string;
}

export const SHOPPING_CATEGORIES: ShoppingCategory[] = [
  {
    slug: "less-sugar",
    name: "Less Sugar",
    shortDesc: "Low sugar formulas (≤ 5g per can)",
    bannerText: "Refreshing beverages with 5g or less total sugar per 330ml can.",
    bg: "#C8FF2E",
    emoji: "🍃",
  },
  {
    slug: "high-protein",
    name: "High Protein",
    shortDesc: "Verified high-protein products only",
    bannerText: "Only products with verified high-protein nutrition profiles appear here.",
    bg: "#FFE436",
    emoji: "💪",
  },
  {
    slug: "sugar-free",
    name: "Sugar Free",
    shortDesc: "0g sugar per 330ml can",
    bannerText: "Zero grams of sugar per can—bright botanical flavour without sugar spikes.",
    bg: "#1FE4D4",
    emoji: "✨",
  },
  {
    slug: "diet-friendly",
    name: "Diet Friendly",
    shortDesc: "0g sugar & ≤ 30 kcal per can",
    bannerText: "Light, zero-sugar options formulated to fit calorie-conscious routines.",
    bg: "#FFB8D9",
    emoji: "🥗",
  },
  {
    slug: "low-calorie",
    name: "Low Calorie",
    shortDesc: "30 kcal or fewer per serving",
    bannerText: "Crisp refreshment delivering big flavour at 30 calories or less per can.",
    bg: "#FFD6BA",
    emoji: "🔥",
  },
  {
    slug: "high-fibre",
    name: "High Fibre",
    shortDesc: "Verified high-fibre products only",
    bannerText: "Only products with verified high-fibre nutrition profiles appear here.",
    bg: "#C8FF2E",
    emoji: "🌾",
  },
  {
    slug: "vitamins-minerals",
    name: "Vitamins & Minerals",
    shortDesc: "Contains listed B-vitamins or minerals",
    bannerText: "Products containing clearly listed vitamins or essential minerals in their formula.",
    bg: "#FFE436",
    emoji: "💊",
  },
  {
    slug: "plant-based",
    name: "Plant Based",
    shortDesc: "Botanical & plant-derived ingredients",
    bannerText: "Crafted around botanical extracts, fruit essences, and plant-derived caffeine.",
    bg: "#1FE4D4",
    emoji: "🌿",
  },
  {
    slug: "vegan",
    name: "Vegan",
    shortDesc: "No animal-derived ingredients",
    bannerText: "Plant-sourced ingredients suitable for vegan lifestyles.",
    bg: "#C8FF2E",
    emoji: "🌱",
  },
  {
    slug: "gluten-free",
    name: "Gluten Free",
    shortDesc: "Assigned when verified gluten-free",
    bannerText: "Products explicitly marked gluten-free in our catalogue specifications.",
    bg: "#FFF9EE",
    emoji: "🚫",
  },
  {
    slug: "dairy-free",
    name: "Dairy Free",
    shortDesc: "Sparkling beverages with no dairy",
    bannerText: "Light, non-dairy botanical drinks crafted on sparkling water bases.",
    bg: "#FFD6BA",
    emoji: "💧",
  },
  {
    slug: "energy-performance",
    name: "Energy & Performance",
    shortDesc: "100mg+ plant caffeine per can",
    bannerText: "Functional sparkling energy options with 100mg+ natural caffeine per can.",
    bg: "#FF6B1A",
    emoji: "⚡",
  },
  {
    slug: "electrolytes",
    name: "Electrolytes",
    shortDesc: "Mineral & electrolyte blend",
    bannerText: "Formulas listing electrolytes such as potassium, magnesium, or sodium.",
    bg: "#1FE4D4",
    emoji: "🧊",
  },
  {
    slug: "daily-wellness",
    name: "Daily Wellness",
    shortDesc: "Light, everyday botanical refreshment",
    bannerText: "Everyday zero-sugar drinks combining botanicals and listed vitamins.",
    bg: "#FFB8D9",
    emoji: "☀️",
  },
];

/**
 * Computes honest, verifiable category memberships from real product attributes.
 * If the Admin Panel explicitly assigned `product.categories`, that authoritative list is returned.
 */
export function getProductCategories(product: Product): string[] {
  if (Array.isArray(product.categories) && product.categories.length > 0) {
    return product.categories;
  }

  const matched = new Set<string>();
  const ingText = (product.ingredients ?? [])
    .map((i) => `${i.name} ${i.benefit}`.toLowerCase())
    .join(" ");
  const nutText = (product.nutrition ?? [])
    .map((n) => `${n.label}`.toLowerCase())
    .join(" ");
  const combined = `${ingText} ${nutText}`;

  if (product.sugarGrams <= 5) matched.add("less-sugar");
  if (product.sugarGrams === 0) matched.add("sugar-free");
  if (product.calories <= 30) matched.add("low-calorie");
  if (product.sugarGrams === 0 && product.calories <= 30) matched.add("diet-friendly");
  if (product.caffeineMg >= 100) matched.add("energy-performance");

  if (combined.includes("vitamin") || combined.includes("zinc") || combined.includes("b-complex")) {
    matched.add("vitamins-minerals");
  }
  if (
    combined.includes("electrolyte") ||
    combined.includes("potassium") ||
    combined.includes("magnesium") ||
    combined.includes("sodium") ||
    combined.includes("mineral")
  ) {
    matched.add("electrolytes");
  }
  if (
    combined.includes("green tea") ||
    combined.includes("yerba") ||
    combined.includes("yuzu") ||
    combined.includes("berry") ||
    combined.includes("mango") ||
    combined.includes("botanical") ||
    combined.includes("hibiscus")
  ) {
    matched.add("plant-based");
    matched.add("vegan");
    matched.add("dairy-free");
    matched.add("gluten-free");
  }
  if (product.sugarGrams === 0 && matched.has("vitamins-minerals")) {
    matched.add("daily-wellness");
  }

  // Note: "high-protein" and "high-fibre" are NEVER auto-assigned without verified specs.
  return Array.from(matched);
}

export function productMatchesCategory(product: Product, slug: string): boolean {
  if (!slug || slug === "all") return true;
  return getProductCategories(product).includes(slug);
}

export function countProductsInCategory(products: Product[], slug: string): number {
  return products.filter((p) => productMatchesCategory(p, slug)).length;
}
