// Rate limits. Counted in Redis (shared between server instances) when it is
// available: one counter per key per window. Otherwise a sliding window in this
// server's memory. Limits stay on either way.
import { tryKv } from "./redis";

const g = globalThis as unknown as { __ctRate?: Map<string, number[]> };
const hits: Map<string, number[]> = (g.__ctRate ??= new Map());

export interface Limit {
  ok: boolean;
  remaining: number;
  retryAfterS: number;
}

export async function rateLimit(key: string, max: number, windowMs: number, now = Date.now()): Promise<Limit> {
  const windowStart = Math.floor(now / windowMs) * windowMs;
  const shared = await tryKv(async (r) => {
    const k = `rl:${key}:${windowStart}`;
    const count = await r.incr(k);
    if (count === 1) await r.pexpire(k, windowMs);
    return count;
  });
  if (shared.ok) {
    const count = shared.value;
    return count > max ? { ok: false, remaining: 0, retryAfterS: Math.max(1, Math.ceil((windowStart + windowMs - now) / 1000)) } : { ok: true, remaining: max - count, retryAfterS: 0 };
  }
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return { ok: false, remaining: 0, retryAfterS: Math.ceil((recent[0] + windowMs - now) / 1000) };
  }
  recent.push(now);
  hits.set(key, recent);
  return { ok: true, remaining: max - recent.length, retryAfterS: 0 };
}

export function resetRateLimits() {
  hits.clear();
}

export const HOUR = 60 * 60 * 1000;
export const SENDER_LIMIT = 20; // checks per hashed sender per hour
export const BRAIN_IP_LIMIT = 300; // /api/brain calls per IP per hour
