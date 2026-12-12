// Hash a sender handle (phone or email) so raw numbers are never stored or logged.
// HMAC-SHA256 with HASH_SECRET, formatted u_<24 hex>, as Merry Shipmas tracking expects.
import { createHmac, randomBytes } from "node:crypto";

// If HASH_SECRET is missing we still reply: hash with a throwaway key that lives
// only in this server instance. Those ids start with tmp_ (not u_), so they are
// never sent to tracking as real users. Raw numbers are still never stored.
let fallbackKey: Buffer | undefined;
let warned = false;

export function normaliseHandle(handle: string): string {
  const h = handle.trim().toLowerCase();
  if (h.includes("@")) return h;
  const digits = h.replace(/[^\d+]/g, "");
  return digits.startsWith("+") ? "+" + digits.slice(1).replace(/\+/g, "") : digits;
}

export function hashSender(handle: string, secret = process.env.HASH_SECRET): string {
  if (!secret) {
    if (!warned) {
      warned = true;
      console.log(JSON.stringify({ route: "hash", warning: "HASH_SECRET missing: using temporary ids" }));
    }
    fallbackKey ??= randomBytes(32);
    const hex = createHmac("sha256", fallbackKey).update(normaliseHandle(handle)).digest("hex");
    return `tmp_${hex.slice(0, 24)}`;
  }
  const hex = createHmac("sha256", secret).update(normaliseHandle(handle)).digest("hex");
  return `u_${hex.slice(0, 24)}`;
}

// Only ids made with the real HASH_SECRET count as a person for tracking.
export const isStableId = (id: string) => /^u_[0-9a-f]{24}$/.test(id);
