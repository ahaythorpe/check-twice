// Linq Partner API v3: webhook verification, inbound parsing and replies.
// Docs: https://docs.linqapp.com/channel/imessage/guides/webhooks/index.md
import { createHmac, timingSafeEqual } from "node:crypto";

export const LINQ_API = "https://api.linqapp.com/api/partner/v3";
export const TOLERANCE_S = 300; // Standard Webhooks replay window (5 minutes)

export type VerifyResult = { ok: true } | { ok: false; reason: "missing_headers" | "stale" | "bad_signature" | "no_secret" };

// Standard Webhooks: HMAC-SHA256 over "{id}.{timestamp}.{rawBody}" with the base64 key after whsec_.
export function verifyWebhook(
  rawBody: string,
  headers: { get(name: string): string | null },
  secret = process.env.LINQ_WEBHOOK_SECRET,
  nowS = Math.floor(Date.now() / 1000),
): VerifyResult {
  if (!secret) return { ok: false, reason: "no_secret" };
  const id = headers.get("webhook-id");
  const ts = headers.get("webhook-timestamp");
  const sigHeader = headers.get("webhook-signature");
  if (!id || !ts || !sigHeader) return { ok: false, reason: "missing_headers" };
  const tsNum = Number(ts);
  if (!Number.isFinite(tsNum) || Math.abs(nowS - tsNum) > TOLERANCE_S) return { ok: false, reason: "stale" };

  const key = Buffer.from(secret.startsWith("whsec_") ? secret.slice(6) : secret, "base64");
  const expected = createHmac("sha256", key).update(`${id}.${ts}.${rawBody}`).digest();
  const match = sigHeader.split(" ").some((sig) => {
    if (!sig.startsWith("v1,")) return false;
    const given = Buffer.from(sig.slice(3), "base64");
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
  return match ? { ok: true } : { ok: false, reason: "bad_signature" };
}

// Test helper and docs example: sign a body the way Linq does.
export function signWebhook(rawBody: string, id: string, ts: number, secret: string): string {
  const key = Buffer.from(secret.startsWith("whsec_") ? secret.slice(6) : secret, "base64");
  return "v1," + createHmac("sha256", key).update(`${id}.${ts}.${rawBody}`).digest("base64");
}

export interface Inbound {
  eventId: string;
  chatId: string;
  sender: string; // raw handle: hash it straight away, never store or log it
  text: string; // empty when they sent only a picture or a file
  media?: boolean; // the message carried a picture or file
  images?: InboundImage[]; // the pictures in it, for the image reader
  shape?: string[]; // part types and mime types only, for the log ("text", "media:image/jpeg")
  isGroup: boolean;
  service?: Service; // how they reached us, so we can answer the same way
}

export type Service = "iMessage" | "SMS" | "RCS";
const asService = (v: unknown): Service | undefined => (v === "iMessage" || v === "SMS" || v === "RCS" ? v : undefined);

interface Part { type?: string; value?: string; url?: string; mime_type?: string; filename?: string; size_bytes?: number }
export interface InboundImage { url: string; mime: string }

// Linq sends a picture as a part of type "media" with a url and a mime_type
// (docs: channel/imessage/guides/messaging/attachments, read 14 Dec 2026).
// A part with no mime_type is judged by its file name.
const IMAGE_NAME = /\.(jpe?g|png|webp|heic|heif|gif)(\?|$)/i;
function imageOf(part: Part): InboundImage | undefined {
  if (!part || part.type === "text" || typeof part.url !== "string" || !part.url.startsWith("https://")) return undefined;
  const mime = typeof part.mime_type === "string" ? part.mime_type.toLowerCase() : "";
  const named = IMAGE_NAME.test(part.filename ?? "") || IMAGE_NAME.test(part.url);
  if (mime ? !mime.startsWith("image/") : !named) return undefined;
  return { url: part.url, mime: mime || "image/jpeg" };
}

// Accepts message.received in both webhook versions (2026-02-03 and 2025-01-01).
// Returns undefined for anything we don't reply to.
export function parseInbound(payload: unknown): Inbound | undefined {
  // Untyped JSON from Linq; every field is checked before use below.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const p = payload as Record<string, any>;
  if (p?.event_type !== "message.received" || typeof p.event_id !== "string") return undefined;
  const d = p.data ?? {};
  const v2026 = d.chat !== undefined || d.sender_handle !== undefined;
  const chatId: unknown = v2026 ? d.chat?.id : d.chat_id;
  const senderHandle = v2026 ? d.sender_handle : d.from_handle;
  const sender: unknown = senderHandle?.handle ?? d.from;
  const isMe = Boolean(senderHandle?.is_me ?? d.is_from_me);
  const parts: Part[] = (v2026 ? d.parts : d.message?.parts) ?? [];
  const text = parts.filter((x) => x?.type === "text" && typeof x.value === "string").map((x) => x.value).join("\n").trim();
  const media = parts.some((x) => x && x.type !== "text");
  const images = parts.map(imageOf).filter((x): x is InboundImage => Boolean(x));
  const shape = parts.filter(Boolean).map((x) => (x.type === "text" ? "text" : `${String(x.type ?? "unknown").slice(0, 20)}:${String(x.mime_type ?? "?").slice(0, 40)}`));
  if (isMe || typeof chatId !== "string" || typeof sender !== "string" || (!text && !media)) return undefined;
  if (v2026 && d.direction && d.direction !== "inbound") return undefined;
  const service = asService(d.service ?? d.message?.service ?? senderHandle?.service);
  return { eventId: p.event_id, chatId, sender, text, ...(media ? { media } : {}), ...(images.length ? { images } : {}), shape, isGroup: Boolean(v2026 ? d.chat?.is_group : d.is_group), ...(service ? { service } : {}) };
}

// "Elf inspecting...": mark the chat as read and show the typing bubble the
// moment a message lands. iMessage only (SMS has neither). Both calls are capped
// at 2 s and never throw: a missed typing bubble must not cost anyone their reply.
export const SIGNAL_TIMEOUT_MS = 2000;

export async function showWorking(chatId: string, service?: Service): Promise<void> {
  const key = process.env.LINQ_API_KEY;
  if (!key || service === "SMS" || service === "RCS") return;
  const call = (path: string) =>
    fetch(`${LINQ_API}/chats/${encodeURIComponent(chatId)}/${path}`, { method: "POST", headers: { authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(SIGNAL_TIMEOUT_MS) }).catch(() => undefined);
  await Promise.all([call("read"), call("typing")]);
}

export const SEND_TIMEOUT_MS = 6000; // see AI_TIMEOUT_MS in llm.ts: 6 + 6 stays under 15 s

// `service` is how the person texted us. Someone who wrote by iMessage gets an
// iMessage back: left to itself Linq can fall back to SMS, and an SMS from a US
// number may never reach a phone overseas.
// `mediaUrl` sends a picture (the verdict seal, then the villain's sticker when
// there is one) as its own message, after the words have gone. iMessage only.
// The pictures are a bonus: they share 3 s, and if one fails the answer has
// already arrived, so nothing is retried and no later picture is tried.
export const SEAL_TIMEOUT_MS = 3000;

export async function sendText(chatId: string, text: string, idempotencyKey: string, service?: Service, mediaUrl?: string | string[]): Promise<{ ok: boolean; status: number }> {
  const key = process.env.LINQ_API_KEY;
  if (!key) {
    // No key: never send anything, by any route. Just say what would have happened.
    console.log(JSON.stringify({ route: "linq", would_send: true, chars: text.length }));
    return { ok: false, status: 0 };
  }
  const post = (parts: object[], idem: string, timeoutMs: number) =>
    fetch(`${LINQ_API}/chats/${encodeURIComponent(chatId)}/messages`, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({ message: { parts, idempotency_key: idem, ...(service === "iMessage" ? { preferred_service: "iMessage" } : {}) } }),
    });
  const res = await post([{ type: "text", value: text }], idempotencyKey, SEND_TIMEOUT_MS);
  if (res.ok && mediaUrl && service === "iMessage") {
    const deadline = Date.now() + SEAL_TIMEOUT_MS;
    const names = ["seal", "sticker"];
    for (const [i, url] of [mediaUrl].flat().slice(0, names.length).entries()) {
      const left = deadline - Date.now();
      const pic = left > 0 ? await post([{ type: "media", url }], `${idempotencyKey}-${names[i]}`, left).catch(() => undefined) : undefined;
      if (!pic?.ok) {
        console.log(JSON.stringify({ route: "linq", [`${names[i]}_sent`]: false, status: pic?.status ?? 0 }));
        break;
      }
    }
  }
  return { ok: res.ok, status: res.status };
}

// Downloads a picture someone sent. Only from Linq's own servers, capped in
// size and time. Linq's file links are long lived. If one asks who we are we
// try once more with our key. Never throws. The link is never logged.
export const IMAGE_FETCH_TIMEOUT_MS = 4000;
export const MAX_INBOUND_IMAGE_BYTES = 8 * 1024 * 1024;
export function isLinqUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && (u.hostname === "linqapp.com" || u.hostname.endsWith(".linqapp.com"));
  } catch {
    return false;
  }
}
export async function fetchInboundImage(image: InboundImage, timeoutMs = IMAGE_FETCH_TIMEOUT_MS): Promise<Buffer | undefined> {
  if (!isLinqUrl(image.url)) return undefined;
  const get = (headers?: Record<string, string>) => fetch(image.url, { headers, redirect: "error", signal: AbortSignal.timeout(timeoutMs) });
  try {
    let res = await get();
    const key = process.env.LINQ_API_KEY;
    if ((res.status === 401 || res.status === 403) && key) res = await get({ authorization: `Bearer ${key}` });
    if (!res.ok || Number(res.headers.get("content-length") ?? 0) > MAX_INBOUND_IMAGE_BYTES) return undefined;
    const bytes = Buffer.from(await res.arrayBuffer());
    return bytes.length && bytes.length <= MAX_INBOUND_IMAGE_BYTES ? bytes : undefined;
  } catch {
    return undefined;
  }
}
