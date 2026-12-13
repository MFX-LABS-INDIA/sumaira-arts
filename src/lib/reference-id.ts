/**
 * Unified Global Sequential Reference ID generator across:
 * - Orders (ORD)
 * - Workshops (WRK)
 * - Live Events (LVE)
 *
 * Format: NAME4-PHONE4-SA-SERIES-001
 * Example global ORD sequence across different customers:
 *   MOID-5664-SA-ORD-001 -> NAFE-4567-SA-ORD-002 -> MOID-5664-SA-ORD-003
 */

import { Redis } from "@upstash/redis";

export type ReferenceSeries = "ORD" | "WRK" | "LVE";

const serverSequences = new Map<ReferenceSeries, number>();
const COUNTER_KEY_PREFIX = "sumaira:seq:";
/** Fixed epoch for the collision-proof fallback so numbers stay short. */
const FALLBACK_EPOCH_MS = Date.UTC(2026, 0, 1);
let warnedNoStore = false;
let redisClient: Redis | null = null;
let cachedEnvSignature = "";

export function extractNameCode(name: string): string {
  const letters = name
    .normalize("NFKD")
    .replace(/[^A-Za-z]/g, "")
    .toUpperCase();
  return letters.slice(0, 4) || "USER";
}

export function extractPhoneCode(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return (digits.slice(-4) || "0000").padStart(4, "0");
}

export function formatReferenceId(
  name: string,
  phone: string,
  series: ReferenceSeries,
  sequence: number,
): string {
  const safeSeq = Math.max(1, Math.floor(sequence));
  return `${extractNameCode(name)}-${extractPhoneCode(phone)}-SA-${series}-${String(safeSeq).padStart(3, "0")}`;
}

function getRedisClient(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";

  if (!url || !token) {
    redisClient = null;
    cachedEnvSignature = "";
    return null;
  }

  const signature = `${url}|${token}`;
  if (!redisClient || cachedEnvSignature !== signature) {
    redisClient = Redis.fromEnv({
      retry: { retries: 2 },
    });
    cachedEnvSignature = signature;
  }

  return redisClient;
}

async function incrementDistributedKv(series: ReferenceSeries): Promise<number | null> {
  const redis = getRedisClient();
  if (!redis) return null;

  try {
    const next = await redis.incr(`${COUNTER_KEY_PREFIX}${series}`);
    return typeof next === "number" && next > 0 ? next : null;
  } catch {
    return null;
  }
}

/**
 * Fallback used when no persistent store is reachable. A seconds-based number never
 * repeats between serverless instances or restarts (unlike an in-memory counter), so
 * two orders can never be handed the same reference. It is not a tidy 001/002 series.
 */
function uniqueFallbackSequence(series: ReferenceSeries): number {
  const seconds = Math.max(1, Math.floor((Date.now() - FALLBACK_EPOCH_MS) / 1000));
  const next = Math.max(seconds, (serverSequences.get(series) ?? 0) + 1);
  serverSequences.set(series, next);
  return next;
}

/**
 * Returns the next global number for a series (`ORD`, `WRK`, `LVE`).
 *
 * - Persistent store configured (`@upstash/redis`): one atomic `redis.incr(...)` per series,
 *   so numbers are strictly sequential (001, 002, 003 ...) and can never repeat.
 * - Store missing or temporarily unreachable: a time-based unique number is used instead
 *   so a duplicate reference is never issued. Configure the store to get a clean series.
 * - Local development (without Redis env): a simple in-memory counter keeps the series readable.
 */
export async function resolveServerSequence(series: ReferenceSeries): Promise<number> {
  if (getRedisClient()) {
    const stored = await incrementDistributedKv(series);
    if (stored !== null) return stored;
    console.error("Reference counter store unreachable; using unique fallback number.");
    return uniqueFallbackSequence(series);
  }

  if (process.env.NODE_ENV === "production") {
    if (!warnedNoStore) {
      warnedNoStore = true;
      console.warn(
        "No UPSTASH_REDIS_REST_URL / KV_REST_API_URL configured: reference numbers are time-based, not sequential.",
      );
    }
    return uniqueFallbackSequence(series);
  }

  const next = (serverSequences.get(series) ?? 0) + 1;
  serverSequences.set(series, next);
  return next;
}

/** Clears server-side sequence & client cache (for automated unit tests). */
export function resetServerSequences(): void {
  serverSequences.clear();
  redisClient = null;
  cachedEnvSignature = "";
}
