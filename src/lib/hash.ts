// Hash a sender handle (phone or email) so raw numbers are never stored or logged.
// HMAC-SHA256 with HASH_SECRET, formatted u_<24 hex>, as Merry Shipmas tracking expects.
import { createHmac } from "node:crypto";

export function normaliseHandle(handle: string): string {
  const h = handle.trim().toLowerCase();
  if (h.includes("@")) return h;
  const digits = h.replace(/[^\d+]/g, "");
  return digits.startsWith("+") ? "+" + digits.slice(1).replace(/\+/g, "") : digits;
}

export function hashSender(handle: string, secret = process.env.HASH_SECRET): string {
  if (!secret) throw new Error("HASH_SECRET is not set");
  const hex = createHmac("sha256", secret).update(normaliseHandle(handle)).digest("hex");
  return `u_${hex.slice(0, 24)}`;
}
