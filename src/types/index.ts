export type ProductSlug =
  | "citrus-blast"
  | "berry-rush"
  | "tropical-storm"
  | "original-energy"
  | (string & {});

export interface NutritionItem {
  label: string;
  value: string;
  unit?: string;
}

export interface ProductIngredient {
  name: string;
  benefit: string;
  origin: string;
  accent: string;
}

export interface ProductTheme {
  primary: string;
  secondary: string;
  accent: string;
  surface: string;
  surfaceDeep: string;
  textOnPrimary: string;
  glow: string;
  badgeText: string;
  canBodyTop: string;
  canBodyBottom: string;
  canStripe: string;
}

export interface ProductPackOption {
  id: "single" | "pack-4" | "pack-12";
  label: string;
  quantity: number;
  priceInr: number;
  savingsLabel?: string;
}

export interface Product {
  id: string;
  slug: ProductSlug;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  flavorNotes: string[];
  category: "Citrus" | "Berry" | "Tropical" | "Original" | string;
  categories?: string[];
  volumeMl: number;
  caffeineMg: number;
  sugarGrams: number;
  calories: number;
  priceInr: number;
  compareAtPriceInr?: number;
  stock: number;
  isFeatured: boolean;
  isActive: boolean;
  rating: number;
  reviewCount: number;
  theme: ProductTheme;
  ingredients: ProductIngredient[];
  nutrition: NutritionItem[];
  packs: ProductPackOption[];
  imageUrl?: string;
  createdAt?: string;
}

export interface CartItem {
  key: string; // `${productId}:${packId}`
  productId: string;
  slug: string;
  name: string;
  packId: "single" | "pack-4" | "pack-12";
  packLabel: string;
  cansPerPack: number;
  unitPriceInr: number;
  quantity: number;
  imageUrl?: string;
  themePrimary: string;
  themeSecondary: string;
  themeSurface: string;
  creationId?: string;
  creationName?: string;
  creationImageUrl?: string;
}

export type OrderStatus =
  | "pending"
  | "payment_failed"
  | "paid"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "demo_paid"
  | "refunded";

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface SavedAddress {
  id: string;
  userId?: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
  createdAt?: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId?: string | null;
  customerEmail: string;
  customerName: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentProvider: "razorpay" | "demo";
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  idempotencyKey?: string | null;
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  items: CartItem[];
  shippingAddress: ShippingAddress;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName?: string;
  phone?: string;
  avatarUrl?: string;
  role: "customer" | "admin";
  createdAt?: string;
}
