export const OWNER_ADMIN_EMAIL = "akshendra.dwivedi1@gmail.com";

/**
 * Matches Supabase Auth's configured Email OTP length (currently 8 digits).
 * If you change Supabase Dashboard -> Auth -> Providers -> Email -> Email OTP Length to 6,
 * set NEXT_PUBLIC_OTP_LENGTH=6 in .env.local to keep UI and emails perfectly synchronized.
 */
export function getOtpLength(): number {
  const parsed = Number(process.env.NEXT_PUBLIC_OTP_LENGTH);
  if (parsed === 6 || parsed === 8) return parsed;
  return 8;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      anonKey &&
      url.startsWith("http") &&
      !url.includes("your-project") &&
      anonKey.length > 20
  );
}

export function isSupabaseAdminConfigured(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(isSupabaseConfigured() && serviceKey && serviceKey.length > 20);
}

export function isRazorpayServerConfigured(): boolean {
  const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  return Boolean(keyId && secret && keyId.startsWith("rzp_") && secret.length > 8);
}

export function isRazorpayClientConfigured(): boolean {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  return Boolean(keyId && keyId.startsWith("rzp_"));
}

/**
 * Returns the exclusive authorized administrator email.
 * Other users can NEVER gain admin privileges through OTP or password login.
 */
export function getOwnerAdminEmail(): string {
  const envEmail = process.env.ADMIN_OWNER_EMAIL?.trim().toLowerCase();
  return envEmail || OWNER_ADMIN_EMAIL;
}

export function isOwnerAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === getOwnerAdminEmail();
}

export function sanitizeRedirectPath(raw: string | null | undefined, fallback = "/account"): string {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  return trimmed;
}

export const SITE_CONFIG = {
  name: "VYORA",
  tagline: "Spark Your Frequency",
  description:
    "Botanical sparkling energy crafted for sharp focus, bold flavour, and zero crash. Designed in India for the next generation of makers, athletes, and creators.",
  supportEmail: "",
  pressEmail: "",
  phone: "",
  location: "Bandra West, Mumbai 400050, India",
  freeShippingThresholdInr: 599,
  flatShippingInr: 79,
};
