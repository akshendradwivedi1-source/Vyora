import { z } from "zod";

export const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(128)
  .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
  .regex(/[a-z]/, "Password must include at least one lowercase letter.")
  .regex(/\d/, "Password must include at least one number.");

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  source: z.string().max(60).optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address."),
  subject: z.string().trim().min(3, "Please enter a brief subject.").max(140),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters.")
    .max(2000),
});

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: z.string().trim().email("Valid email is required."),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s-]{10,15}$/, "Enter a valid Indian mobile number."),
  line1: z.string().trim().min(5, "Street address is required.").max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2, "City is required.").max(80),
  state: z.string().trim().min(2, "State is required.").max(80),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit Indian PIN code."),
});

export const savedAddressSchema = z.object({
  label: z.string().trim().min(1, "Label is required (e.g. Home, Office).").max(40),
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s-]{10,15}$/, "Enter a valid Indian mobile number."),
  line1: z.string().trim().min(5, "Street address is required.").max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2, "City is required.").max(80),
  state: z.string().trim().min(2, "State is required.").max(80),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit Indian PIN code."),
  isDefault: z.boolean().optional(),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters.").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^$|^[+]?[\d\s-]{10,15}$/, "Enter a valid phone number.")
    .optional(),
});

export const cartItemSchema = z.object({
  key: z.string(),
  productId: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  packId: z.enum(["single", "pack-4", "pack-12"]),
  packLabel: z.string().min(1),
  cansPerPack: z.number().int().positive().max(24),
  unitPriceInr: z.number().positive(),
  quantity: z.number().int().positive().max(50),
  imageUrl: z.string().optional(),
  themePrimary: z.string(),
  themeSecondary: z.string(),
  themeSurface: z.string(),
  creationId: z.string().max(120).optional(),
  creationName: z.string().max(140).optional(),
  creationImageUrl: z.string().max(2000).optional(),
});

export const createOrderSchema = z.object({
  items: z.array(cartItemSchema).min(1, "Your cart is empty."),
  shippingAddress: shippingAddressSchema,
  notes: z.string().max(400).optional(),
  couponCode: z.string().max(40).optional(),
  idempotencyKey: z.string().min(8).max(120).optional(),
  mode: z.enum(["razorpay", "demo"]).optional(),
});

export const verifyPaymentSchema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export const paymentFailureSchema = z.object({
  orderId: z.string().min(1),
  reason: z.enum(["failed", "cancelled"]).default("failed"),
  description: z.string().max(300).optional(),
});

export const productInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens."),
  name: z.string().trim().min(3).max(120),
  shortName: z.string().trim().min(2).max(60),
  tagline: z.string().trim().min(4).max(180),
  description: z.string().trim().min(10).max(1500),
  category: z.string().trim().min(2).max(40),
  priceInr: z.number().positive().max(10000),
  stock: z.number().int().min(0).max(100000),
  caffeineMg: z.number().int().min(0).max(500).default(140),
  calories: z.number().int().min(0).max(500).default(20),
  sugarGrams: z.number().int().min(0).max(100).default(0),
  volumeMl: z.number().int().min(100).max(2000).default(330),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  imageUrl: z.string().max(500).optional(),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#C8FF2E"),
  secondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#00D67D"),
  surfaceColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#09170D"),
  flavorNotes: z.array(z.string()).default(["Crisp Citrus", "Botanical"]),
});

export const updateOrderStatusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum([
    "pending",
    "payment_failed",
    "paid",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ]),
});

export const otpSendSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export const otpVerifySchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  token: z
    .string()
    .trim()
    .regex(/^\d{6,8}$/, "Please enter the complete verification code."),
  next: z.string().optional(),
  purpose: z.enum(["email", "signup"]).optional(),
});
