export type RewardTierId = "starter" | "explorer" | "insider" | "vip";

export interface RewardTier {
  id: RewardTierId;
  name: string;
  minLifetimePoints: number;
  sortOrder: number;
  badgeColor: string;
  perks: string[];
}

export interface RewardRule {
  id: string;
  title: string;
  description: string;
  points: number;
  isActive: boolean;
  maxPerUser: number | null;
}

export interface RewardCatalogueItem {
  id: string;
  title: string;
  description: string;
  pointsRequired: number;
  rewardType: "flat_discount" | "percent_discount" | "free_shipping" | "merchandise";
  discountValue: number;
  minOrderInr: number;
  minTierId?: RewardTierId | null;
  expiryDays: number;
  isActive: boolean;
}

export interface RewardAccount {
  userId: string;
  availablePoints: number;
  lifetimePoints: number;
  redeemedPoints: number;
  tierId: RewardTierId;
  isSuspended: boolean;
  suspensionReason?: string | null;
}

export interface RewardTransaction {
  id: string;
  userId: string;
  ruleId?: string | null;
  orderId?: string | null;
  txType: "earn" | "redeem" | "adjust" | "reversal" | "expire";
  pointsDelta: number;
  balanceAfter: number;
  description: string;
  createdAt: string;
}

export interface RewardRedemption {
  id: string;
  userId: string;
  rewardId?: string | null;
  rewardTitle: string;
  rewardType: "flat_discount" | "percent_discount" | "free_shipping" | "merchandise";
  discountValue: number;
  minOrderInr: number;
  pointsSpent: number;
  couponCode: string;
  status: "active" | "reserved" | "used" | "expired" | "cancelled";
  expiresAt: string;
  createdAt: string;
}

export interface RewardAchievement {
  id: string;
  badgeKey: string;
  title: string;
  description: string;
  unlockedAt: string;
}

export interface ReferralEvent {
  id: string;
  referralCode: string;
  status: "pending" | "qualified" | "rejected";
  pointsAwarded: number;
  createdAt: string;
  qualifiedAt?: string | null;
}

export interface RewardCampaign {
  id: string;
  name: string;
  description: string;
  multiplier: number;
  bonusPoints: number;
  isActive: boolean;
  startsAt: string;
  endsAt?: string | null;
}
