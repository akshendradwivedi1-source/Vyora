import type { RewardRule, RewardTier } from "@/types/rewards";

export const DEFAULT_TIERS: RewardTier[] = [
  {
    id: "starter",
    name: "VYORA Starter",
    minLifetimePoints: 0,
    sortOrder: 1,
    badgeColor: "#C8FF2E",
    perks: ["Earn standard points on every sip", "Access to core discount coupons"],
  },
  {
    id: "explorer",
    name: "VYORA Explorer",
    minLifetimePoints: 1000,
    sortOrder: 2,
    badgeColor: "#1FE4D4",
    perks: ["Special Explorer offers", "Exclusive achievement badges"],
  },
  {
    id: "insider",
    name: "VYORA Insider",
    minLifetimePoints: 3000,
    sortOrder: 3,
    badgeColor: "#FFE436",
    perks: ["Early access to seasonal drops", "Special Insider reward catalogue"],
  },
  {
    id: "vip",
    name: "VYORA VIP",
    minLifetimePoints: 7500,
    sortOrder: 4,
    badgeColor: "#FF6B1A",
    perks: ["Exclusive VIP offers & merch", "Priority customer support"],
  },
];

export const DEFAULT_RULES: RewardRule[] = [
  {
    id: "account_created",
    title: "Create an account",
    description: "Welcome bonus on verified account signup",
    points: 50,
    isActive: true,
    maxPerUser: 1,
  },
  {
    id: "first_purchase",
    title: "Complete first purchase",
    description: "Bonus awarded on your first paid VYORA order",
    points: 100,
    isActive: true,
    maxPerUser: 1,
  },
  {
    id: "purchase_spend",
    title: "Every ₹100 spent",
    description: "10 points per ₹100 paid (excluding cancelled/refunded)",
    points: 10,
    isActive: true,
    maxPerUser: null,
  },
  {
    id: "approved_review",
    title: "Write an approved product review",
    description: "Share feedback on a verified purchase",
    points: 25,
    isActive: true,
    maxPerUser: 5,
  },
  {
    id: "profile_complete",
    title: "Complete customer profile",
    description: "Add your full name and phone number",
    points: 25,
    isActive: true,
    maxPerUser: 1,
  },
  {
    id: "referral_qualifying",
    title: "Refer a new customer",
    description: "Awarded after your friend completes their first paid order",
    points: 100,
    isActive: true,
    maxPerUser: 25,
  },
  {
    id: "birthday_reward",
    title: "Birthday reward",
    description: "Annual birthday celebration bonus",
    points: 50,
    isActive: true,
    maxPerUser: null,
  },
];

export const ACHIEVEMENT_CATALOG = [
  {
    badgeKey: "first_sip",
    title: "First Sip",
    description: "Complete your first paid VYORA order",
    emoji: "🥤",
  },
  {
    badgeKey: "vyora_explorer",
    title: "VYORA Explorer",
    description: "Explore multiple VYORA flavours or reach Explorer tier",
    emoji: "🧭",
  },
  {
    badgeKey: "loyal_customer",
    title: "Loyal Customer",
    description: "Complete 3 or more paid orders",
    emoji: "💖",
  },
  {
    badgeKey: "flavour_collector",
    title: "Flavour Collector",
    description: "Purchase at least 2 different VYORA flavours",
    emoji: "🍊",
  },
  {
    badgeKey: "vyora_vip",
    title: "VYORA VIP",
    description: "Reach the highest VYORA VIP membership tier",
    emoji: "👑",
  },
];
