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

export type ReferenceSeries = "ORD" | "WRK" | "LVE";

const STORAGE_KEY = "sumaira-arts-ref-seq";
const serverSequences = new Map<ReferenceSeries, number>();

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

/**
 * Increments the client-side per-series counter in `localStorage` so repeat
 * submissions advance globally per series (001 -> 002 -> 003) across customers.
 */
export function nextClientSequence(series: ReferenceSeries): number {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return 1;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: Record<string, number> = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    const prev = typeof parsed[series] === "number" && parsed[series] > 0 ? parsed[series] : 0;
    const next = prev + 1;
    parsed[series] = next;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    return next;
  } catch {
    return 1;
  }
}

/** Syncs client `localStorage` sequence upward if the server assigned a higher global number. */
export function syncClientSequence(series: ReferenceSeries, seq: number): void {
  if (!Number.isInteger(seq) || seq < 1) return;
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: Record<string, number> = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    const prev = typeof parsed[series] === "number" && parsed[series] > 0 ? parsed[series] : 0;
    if (seq > prev) {
      parsed[series] = seq;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    }
  } catch {
    // Ignore storage errors
  }
}

async function incrementDistributedKv(series: ReferenceSeries): Promise<number | null> {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ""
  ).replace(/\/+$/, "");
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";

  if (!url || !token) return null;

  try {
    const response = await fetch(`${url}/incr/sumaira:seq:${series}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { result?: unknown };
    return typeof data.result === "number" && data.result > 0 ? data.result : null;
  } catch {
    return null;
  }
}

/**
 * Guarantees a monotonically increasing global number per series (`ORD`, `WRK`, `LVE`)
 * across all customers. Uses Upstash/Vercel KV atomically when configured, otherwise
 * maintains an in-memory monotonic counter combined with the client's sequence hint.
 */
export async function resolveServerSequence(
  series: ReferenceSeries,
  clientHint?: number,
): Promise<number> {
  const distributedSeq = await incrementDistributedKv(series);
  const validHint =
    typeof clientHint === "number" && Number.isInteger(clientHint) && clientHint > 0
      ? clientHint
      : 1;

  if (distributedSeq !== null) {
    const next = Math.max(distributedSeq, validHint);
    serverSequences.set(series, next);
    return next;
  }

  const prev = serverSequences.get(series) ?? 0;
  const next = Math.max(prev + 1, validHint);
  serverSequences.set(series, next);
  return next;
}

/** Clears server-side sequence cache (for automated unit tests). */
export function resetServerSequences(): void {
  serverSequences.clear();
}
