import { beforeEach, describe, expect, it } from "vitest";
import { randomBytes } from "node:crypto";
import { parseInbound, signWebhook, verifyWebhook } from "../src/lib/linq";
import { hashSender } from "../src/lib/hash";
import { redactForPublic } from "../src/lib/redact";
import { handleInbound } from "../src/lib/handle";
import { lastTurns, markSeen, resetStore } from "../src/lib/store";

// Fake secrets for tests only.
const SECRET = "whsec_" + randomBytes(32).toString("base64");
process.env.HASH_SECRET = "test-hash-secret";
delete process.env.OPENAI_API_KEY;

const PHONE = "+61412345678";
const event = (text: string, id = "evt_1") => ({
  api_version: "v3",
  webhook_version: "2026-02-03",
  event_type: "message.received",
  event_id: id,
  created_at: new Date().toISOString(),
  data: {
    chat: { id: "chat_1", is_group: false },
    id: "msg_1",
    direction: "inbound",
    sender_handle: { handle: PHONE, is_me: false },
    parts: [{ type: "text", value: text }],
  },
});

const headersFor = (body: string, ts: number, secret = SECRET, id = "msg_abc") =>
  new Headers({ "webhook-id": id, "webhook-timestamp": String(ts), "webhook-signature": signWebhook(body, id, ts, secret) });

describe("webhook signature", () => {
  const body = JSON.stringify(event("hi"));
  const now = Math.floor(Date.now() / 1000);

  it("accepts a valid signature", () => {
    expect(verifyWebhook(body, headersFor(body, now), SECRET, now)).toEqual({ ok: true });
  });
  it("rejects a wrong secret", () => {
    const other = "whsec_" + randomBytes(32).toString("base64");
    expect(verifyWebhook(body, headersFor(body, now, other), SECRET, now)).toEqual({ ok: false, reason: "bad_signature" });
  });
  it("rejects a tampered body", () => {
    expect(verifyWebhook(body + " ", headersFor(body, now), SECRET, now)).toEqual({ ok: false, reason: "bad_signature" });
  });
  it("rejects a stale timestamp (over 300s)", () => {
    expect(verifyWebhook(body, headersFor(body, now - 301), SECRET, now)).toEqual({ ok: false, reason: "stale" });
    expect(verifyWebhook(body, headersFor(body, now + 301), SECRET, now)).toEqual({ ok: false, reason: "stale" });
  });
  it("accepts one of several signatures and rejects missing headers", () => {
    const h = headersFor(body, now);
    h.set("webhook-signature", "v1,AAAA " + h.get("webhook-signature"));
    expect(verifyWebhook(body, h, SECRET, now).ok).toBe(true);
    expect(verifyWebhook(body, new Headers(), SECRET, now)).toEqual({ ok: false, reason: "missing_headers" });
  });
});

describe("hash", () => {
  it("formats as u_ + 24 hex and ignores phone formatting", () => {
    const h = hashSender(PHONE);
    expect(h).toMatch(/^u_[0-9a-f]{24}$/);
    expect(hashSender("+61 412 345 678")).toBe(h);
    expect(h).not.toContain("412345678");
  });
});

describe("public redaction", () => {
  it("removes phone numbers, emails and names but keeps Mum and brands", () => {
    expect(redactForPublic("Hi Mum, it's Sarah. Call 0412 345 678 or email sarah.j@example.com")).toBe(
      "Hi Mum, it's [name]. Call [phone] or email [email]",
    );
    expect(redactForPublic("Hello John Smith, this is Netflix")).toBe("Hello [name], this is Netflix");
    expect(redactForPublic("Overdue fine: linkt-payments.info - Jo, call me")).toBe("Overdue fine: linkt-payments.info - [name], call me");
  });
});

describe("inbound flow", () => {
  beforeEach(() => resetStore());

  it("parses both webhook versions", () => {
    expect(parseInbound(event("hello"))).toMatchObject({ chatId: "chat_1", sender: PHONE, text: "hello", isGroup: false });
    const old = { event_type: "message.received", event_id: "e2", data: { chat_id: "c2", from: PHONE, is_from_me: false, message: { parts: [{ type: "text", value: "yo" }] } } };
    expect(parseInbound(old)).toMatchObject({ chatId: "c2", text: "yo" });
    expect(parseInbound({ ...event("x"), event_type: "message.sent" })).toBeUndefined();
  });

  it("dedupes repeated event ids", async () => {
    expect(await markSeen("evt_9")).toBe(true);
    expect(await markSeen("evt_9")).toBe(false);
  });

  it("checks, replies, remembers the scam for REAL, and mirrors redacted turns", async () => {
    const sent: string[] = [];
    const send = async (_c: string, text: string) => (sent.push(text), { ok: true, status: 200 });

    await handleInbound(parseInbound(event("AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay. Call me on 0412 999 888"))!, send);
    await handleInbound(parseInbound(event("REAL", "evt_2"))!, send);

    expect(sent[0]).toMatch(/^🔴 NAUGHTY: reject it\. Classic Bin Chicken: fake parcel fee\./);
    expect(sent[3]).toMatch(/^🎅 Santa's pick: /);
    expect(sent[4]).toContain("auspost.com.au");

    const turns = await lastTurns();
    expect(turns).toHaveLength(4);
    const json = JSON.stringify(turns);
    expect(json).not.toContain("412");
    expect(json).not.toContain(PHONE);
    expect(turns[0]).toMatchObject({ direction: "in", verdict: "NAUGHTY" });
    expect(turns[1].latency_ms).toBeTypeOf("number");
  });

  it("keeps only the last 5 turns", async () => {
    const send = async () => ({ ok: true, status: 200 });
    for (let i = 0; i < 4; i++) await handleInbound(parseInbound(event(`msg ${i}`, `e${i}`))!, send);
    expect(await lastTurns()).toHaveLength(5);
  });
});

import { processWebhook } from "../src/lib/webhook";

describe("webhook end to end (no real sending)", () => {
  beforeEach(() => resetStore());

  it("sends exactly one reply, containing the verdict once, even when Linq retries the same event", async () => {
    process.env.LINQ_WEBHOOK_SECRET = SECRET;
    const sent: string[] = [];
    const send = async (_c: string, text: string) => (sent.push(text), { ok: true, status: 200 });
    const tasks: Promise<unknown>[] = [];
    const schedule = (t: () => Promise<unknown>) => void tasks.push(t());

    const body = JSON.stringify(event("AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay", "evt_dup"));
    const now = Math.floor(Date.now() / 1000);
    const first = await processWebhook(body, headersFor(body, now), schedule, send);
    // A retry carries the same event_id but new timestamp and signature headers.
    const retry = await processWebhook(body, headersFor(body, now + 5, SECRET, "msg_retry"), schedule, send);
    await Promise.all(tasks);

    expect(first).toEqual({ status: 200, body: { received: true } });
    expect(retry.body).toMatchObject({ duplicate: true });
    expect(sent).toHaveLength(4); // the verdict, what to do, the clues, then Santa's pick: each exactly once
    expect(sent.join("\n").match(/NAUGHTY/g)).toHaveLength(1);
    expect(sent[3]).toMatch(/^🎅 Santa's pick: /);
  });

  it("never sends without LINQ_API_KEY: logs 'would send' and reports not sent", async () => {
    delete process.env.LINQ_API_KEY;
    const { sendText } = await import("../src/lib/linq");
    const calls: unknown[] = [];
    const realFetch = globalThis.fetch;
    globalThis.fetch = (async (...a: unknown[]) => (calls.push(a), new Response())) as typeof fetch;
    try {
      expect(await sendText("chat_1", "hi", "k")).toEqual({ ok: false, status: 0 });
      expect(calls).toHaveLength(0);
    } finally {
      globalThis.fetch = realFetch;
    }
  });

  it("rejects an unsigned request without replying", async () => {
    const tasks: unknown[] = [];
    const r = await processWebhook(JSON.stringify(event("hi", "evt_u")), new Headers(), () => tasks.push(1));
    expect(r.status).toBe(401);
    expect(tasks).toHaveLength(0);
  });
});

import { hasLink } from "../src/lib/brain";

describe("Linq rule: no links in the first message", () => {
  beforeEach(() => resetStore());
  const SAMPLES = [
    "AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay",
    "Hi Mum, I dropped my phone, this is my new number. Can you help me pay a bill today?",
    "Your Linkt toll account is overdue. Avoid a $150 fine: linkt-payments.info",
    "Congrats! You've been selected for a remote job paying $450/day. Reply YES on WhatsApp",
    "Your Netflix payment failed. Update your card here: netf1ix-billing.com",
    "ATO: you have a tax refund pending, verify at ato-refunds.net",
    "Check this out bit.ly/abc",
    "START",
    "HELP",
    "REPORT",
    "REAL",
  ];

  it.each(SAMPLES)("first reply has no link or domain: %s", async (text) => {
    const sent: string[] = [];
    await handleInbound(parseInbound(event(text))!, async (_c, t) => (sent.push(t), { ok: true, status: 200 }));
    expect(hasLink(sent[0])).toBe(false);
  });

  it("later replies may include the official website", async () => {
    const sent: string[] = [];
    const send = async (_c: string, t: string) => (sent.push(t), { ok: true, status: 200 });
    await handleInbound(parseInbound(event(SAMPLES[0], "a1"))!, send);
    await handleInbound(parseInbound(event("REAL", "a2"))!, send);
    expect(hasLink(sent[0])).toBe(false);
    expect(sent[3]).toContain("Santa's pick");
    for (const t of sent.slice(0, 4)) expect(hasLink(t)).toBe(false); // no link in any part of the first reply
    expect(sent[4]).toContain("auspost.com.au");
  });
});
