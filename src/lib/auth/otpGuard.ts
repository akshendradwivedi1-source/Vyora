/**
 * Server-side OTP security guard:
 * - Resend cooldown (60 seconds per email)
 * - Send rate limiting (max 5 sends per 15 min per email, max 12 per 15 min per IP)
 * - Verification brute-force protection (max 5 failed attempts per 10 min per email)
 *
 * NOTE: This module NEVER generates, stores, or validates OTP codes.
 * All OTP generation, expiry, and cryptographic verification happen inside Supabase Auth.
 */

export const OTP_RESEND_COOLDOWN_SECONDS = 60;
export const OTP_SEND_WINDOW_MS = 15 * 60 * 1000;
export const OTP_MAX_SENDS_PER_EMAIL = 5;
export const OTP_MAX_SENDS_PER_IP = 12;

export const OTP_VERIFY_WINDOW_MS = 10 * 60 * 1000;
export const OTP_MAX_VERIFY_ATTEMPTS = 5;

interface RateEntry {
  timestamps: number[];
}

interface VerifyEntry {
  attempts: number;
  windowStart: number;
}

interface OtpGuardStore {
  emailSends: Map<string, RateEntry>;
  ipSends: Map<string, RateEntry>;
  verifyFailures: Map<string, VerifyEntry>;
}

const globalForOtp = globalThis as unknown as { __vyoraOtpGuard?: OtpGuardStore };

function getStore(): OtpGuardStore {
  if (!globalForOtp.__vyoraOtpGuard) {
    globalForOtp.__vyoraOtpGuard = {
      emailSends: new Map(),
      ipSends: new Map(),
      verifyFailures: new Map(),
    };
  }
  return globalForOtp.__vyoraOtpGuard;
}

function prune(timestamps: number[], windowMs: number, now: number): number[] {
  return timestamps.filter((ts) => now - ts < windowMs);
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}

export function checkOtpSendLimit(email: string, ip: string): {
  allowed: boolean;
  reason?: "cooldown" | "email_rate" | "ip_rate";
  retryAfterSeconds?: number;
} {
  const store = getStore();
  const now = Date.now();
  const normEmail = email.trim().toLowerCase();

  const emailEntry = store.emailSends.get(normEmail) ?? { timestamps: [] };
  emailEntry.timestamps = prune(emailEntry.timestamps, OTP_SEND_WINDOW_MS, now);
  store.emailSends.set(normEmail, emailEntry);

  // Cooldown check from most recent send
  const lastSend = emailEntry.timestamps[emailEntry.timestamps.length - 1];
  if (lastSend && now - lastSend < OTP_RESEND_COOLDOWN_SECONDS * 1000) {
    const retryAfterSeconds = Math.ceil(
      (OTP_RESEND_COOLDOWN_SECONDS * 1000 - (now - lastSend)) / 1000
    );
    return { allowed: false, reason: "cooldown", retryAfterSeconds };
  }

  // Per-email rate limit
  if (emailEntry.timestamps.length >= OTP_MAX_SENDS_PER_EMAIL) {
    const oldest = emailEntry.timestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((OTP_SEND_WINDOW_MS - (now - oldest)) / 1000)
    );
    return { allowed: false, reason: "email_rate", retryAfterSeconds };
  }

  // Per-IP rate limit
  const ipEntry = store.ipSends.get(ip) ?? { timestamps: [] };
  ipEntry.timestamps = prune(ipEntry.timestamps, OTP_SEND_WINDOW_MS, now);
  store.ipSends.set(ip, ipEntry);

  if (ipEntry.timestamps.length >= OTP_MAX_SENDS_PER_IP) {
    const oldest = ipEntry.timestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((OTP_SEND_WINDOW_MS - (now - oldest)) / 1000)
    );
    return { allowed: false, reason: "ip_rate", retryAfterSeconds };
  }

  return { allowed: true };
}

export function recordOtpSend(email: string, ip: string): void {
  const store = getStore();
  const now = Date.now();
  const normEmail = email.trim().toLowerCase();

  const emailEntry = store.emailSends.get(normEmail) ?? { timestamps: [] };
  emailEntry.timestamps = [...prune(emailEntry.timestamps, OTP_SEND_WINDOW_MS, now), now];
  store.emailSends.set(normEmail, emailEntry);

  const ipEntry = store.ipSends.get(ip) ?? { timestamps: [] };
  ipEntry.timestamps = [...prune(ipEntry.timestamps, OTP_SEND_WINDOW_MS, now), now];
  store.ipSends.set(ip, ipEntry);

  // When a fresh OTP is issued (after cooldown), reset failed verify attempts
  store.verifyFailures.delete(normEmail);
}

export function checkOtpVerifyLock(email: string): {
  locked: boolean;
  attemptsUsed: number;
  remainingAttempts: number;
  retryAfterSeconds: number;
} {
  const store = getStore();
  const now = Date.now();
  const normEmail = email.trim().toLowerCase();
  const entry = store.verifyFailures.get(normEmail);

  if (!entry || now - entry.windowStart >= OTP_VERIFY_WINDOW_MS) {
    if (entry) store.verifyFailures.delete(normEmail);
    return {
      locked: false,
      attemptsUsed: 0,
      remainingAttempts: OTP_MAX_VERIFY_ATTEMPTS,
      retryAfterSeconds: 0,
    };
  }

  if (entry.attempts >= OTP_MAX_VERIFY_ATTEMPTS) {
    return {
      locked: true,
      attemptsUsed: entry.attempts,
      remainingAttempts: 0,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((OTP_VERIFY_WINDOW_MS - (now - entry.windowStart)) / 1000)
      ),
    };
  }

  return {
    locked: false,
    attemptsUsed: entry.attempts,
    remainingAttempts: OTP_MAX_VERIFY_ATTEMPTS - entry.attempts,
    retryAfterSeconds: 0,
  };
}

export function recordOtpVerifyFailure(email: string): {
  attemptsUsed: number;
  remainingAttempts: number;
  locked: boolean;
  retryAfterSeconds: number;
} {
  const store = getStore();
  const now = Date.now();
  const normEmail = email.trim().toLowerCase();
  const existing = store.verifyFailures.get(normEmail);

  let entry: VerifyEntry;
  if (!existing || now - existing.windowStart >= OTP_VERIFY_WINDOW_MS) {
    entry = { attempts: 1, windowStart: now };
  } else {
    entry = { attempts: existing.attempts + 1, windowStart: existing.windowStart };
  }

  store.verifyFailures.set(normEmail, entry);
  const locked = entry.attempts >= OTP_MAX_VERIFY_ATTEMPTS;
  return {
    attemptsUsed: entry.attempts,
    remainingAttempts: Math.max(0, OTP_MAX_VERIFY_ATTEMPTS - entry.attempts),
    locked,
    retryAfterSeconds: locked
      ? Math.max(1, Math.ceil((OTP_VERIFY_WINDOW_MS - (now - entry.windowStart)) / 1000))
      : 0,
  };
}

export function clearOtpVerifyFailures(email: string): void {
  getStore().verifyFailures.delete(email.trim().toLowerCase());
}
