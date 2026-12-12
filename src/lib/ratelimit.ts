// Sliding-window rate limits. In-memory like the rest of the store for now:
// swap for Redis (Upstash) alongside store.ts before judging.
const g = globalThis as unknown as { __ctRate?: Map<string, number[]> };
const hits: Map<string, number[]> = (g.__ctRate ??= new Map());

export interface Limit {
  ok: boolean;
  remaining: number;
  retryAfterS: number;
}

export async function rateLimit(key: string, max: number, windowMs: number, now = Date.now()): Promise<Limit> {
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
export const BRAIN_IP_LIMIT = 30; // /api/brain calls per IP per hour
