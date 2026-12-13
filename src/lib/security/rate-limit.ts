/**
 * Multi-dimensional rate limiter & anti-burst guard protecting forms and API routes:
 * 1. Rapid Burst Cooldown (max 1 submission per 15s per IP per form)
 * 2. Per-IP per-scope window (max 4 submissions / 15 min on a form)
 * 3. Per-IP global cross-form burst cap (max 8 total submissions / 15 min across the whole site)
 * 4. Per-recipient email cooldown (max 3 submissions / 30 min against distributed email bombing)
 * 5. Per-phone-number cooldown (max 3 submissions / 30 min against disposable-email spam rotation)
 * 6. Identical submission fingerprint lock (max 1 same scope+email+phone per 60s against double-submit/spam)
 */

interface BucketEntry {
  count: number;
  resetAt: number;
}

const MAX_TRACKED_KEYS = 8000;
const buckets = new Map<string, BucketEntry>();

const DEFAULT_BURST_COOLDOWN_MS = 15 * 1000;
const DUPLICATE_FINGERPRINT_WINDOW_MS = 60 * 1000;

const DEFAULT_SCOPE_WINDOW_MS = 15 * 60 * 1000;
const DEFAULT_SCOPE_MAX = 4;

const GLOBAL_WINDOW_MS = 15 * 60 * 1000;
const GLOBAL_MAX = 8;

const CONTACT_WINDOW_MS = 30 * 60 * 1000;
const CONTACT_MAX = 3;

function consumeBucket(key: string, max: number, windowMs: number, now: number): boolean {
  if (buckets.size >= MAX_TRACKED_KEYS) {
    for (const [k, entry] of buckets) {
      if (entry.resetAt <= now) buckets.delete(k);
    }
    if (buckets.size >= MAX_TRACKED_KEYS) {
      const oldest = buckets.keys().next().value;
      if (oldest !== undefined) buckets.delete(oldest);
    }
  }

  const existing = buckets.get(key);
  if (existing && existing.resetAt > now) {
    if (existing.count >= max) return true;
    existing.count += 1;
    return false;
  }

  buckets.set(key, { count: 1, resetAt: now + windowMs });
  return false;
}

/**
 * Extracts client IP prioritizing trusted edge proxy headers (Vercel / Cloudflare)
 * so attackers cannot bypass limits by spoofing trailing X-Forwarded-For values.
 */
export function getTrustedClientIp(requestHeaders: Headers): string {
  const vercelIp = requestHeaders.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercelIp) return vercelIp;

  const cfIp = requestHeaders.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const realIp = requestHeaders.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;

  return "unknown";
}

export interface RateLimitCheckOptions {
  scope: string;
  ip: string;
  email?: string;
  phone?: string;
  maxPerScope?: number;
  windowMs?: number;
  burstCooldownMs?: number;
  skipBurstCheck?: boolean;
}

/**
 * Returns `true` if the submission should be blocked due to rate limiting or rapid spam bursting.
 */
export function checkSubmissionRateLimit({
  scope,
  ip,
  email,
  phone,
  maxPerScope = DEFAULT_SCOPE_MAX,
  windowMs = DEFAULT_SCOPE_WINDOW_MS,
  burstCooldownMs = DEFAULT_BURST_COOLDOWN_MS,
  skipBurstCheck = false,
}: RateLimitCheckOptions): boolean {
  const now = Date.now();
  const normalizedIp = ip || "unknown";

  // 1. Rapid burst cooldown per IP per form (blocks rapid automated double-posts)
  if (!skipBurstCheck && burstCooldownMs > 0) {
    if (consumeBucket(`burst:${scope}:${normalizedIp}`, 1, burstCooldownMs, now)) {
      return true;
    }
  }

  // 2. Per-IP per-form sliding window
  if (consumeBucket(`scope:${scope}:${normalizedIp}`, maxPerScope, windowMs, now)) {
    return true;
  }

  // 3. Global cross-site IP burst cap (skipped for read-only token-issue calls)
  if (!skipBurstCheck && consumeBucket(`global:${normalizedIp}`, GLOBAL_MAX, GLOBAL_WINDOW_MS, now)) {
    return true;
  }

  // 4. Per-recipient email cooldown
  const normalizedEmail = email?.trim().toLowerCase();
  if (normalizedEmail) {
    if (consumeBucket(`email:${normalizedEmail}`, CONTACT_MAX, CONTACT_WINDOW_MS, now)) {
      return true;
    }
  }

  // 5. Per-phone-number cooldown (blocks attackers rotating emails with the same phone)
  const normalizedPhone = phone?.replace(/\D/g, "");
  if (normalizedPhone && normalizedPhone.length >= 6) {
    if (consumeBucket(`phone:${normalizedPhone}`, CONTACT_MAX, CONTACT_WINDOW_MS, now)) {
      return true;
    }
  }

  // 6. Duplicate submission fingerprint lock (prevents double-click / replay bursts within 60s)
  if (normalizedEmail && normalizedPhone) {
    if (
      consumeBucket(
        `dup:${scope}:${normalizedEmail}:${normalizedPhone}`,
        1,
        DUPLICATE_FINGERPRINT_WINDOW_MS,
        now,
      )
    ) {
      return true;
    }
  }

  return false;
}

/** Returns the longest active retry window for a submission identity. */
export function getRateLimitRetryAfterSeconds({
  scope,
  ip,
  email,
  phone,
}: Pick<RateLimitCheckOptions, "scope" | "ip" | "email" | "phone">): number {
  const now = Date.now();
  const normalizedIp = ip || "unknown";
  const normalizedEmail = email?.trim().toLowerCase();
  const normalizedPhone = phone?.replace(/\D/g, "");
  const keys = [
    `burst:${scope}:${normalizedIp}`,
    `scope:${scope}:${normalizedIp}`,
    `global:${normalizedIp}`,
    normalizedEmail ? `email:${normalizedEmail}` : "",
    normalizedPhone && normalizedPhone.length >= 6 ? `phone:${normalizedPhone}` : "",
    normalizedEmail && normalizedPhone
      ? `dup:${scope}:${normalizedEmail}:${normalizedPhone}`
      : "",
  ].filter(Boolean);
  const resetAt = keys.reduce((latest, key) => Math.max(latest, buckets.get(key)?.resetAt ?? 0), now);
  return Math.max(1, Math.ceil((resetAt - now) / 1000));
}

/** Resets all rate-limit buckets (used in automated unit tests). */
export function resetRateLimitBuckets(): void {
  buckets.clear();
}
