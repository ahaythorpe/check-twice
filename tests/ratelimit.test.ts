import { beforeEach, describe, expect, it } from "vitest";
import { HOUR, rateLimit, resetRateLimits } from "../src/lib/ratelimit";
import { handleInbound, SLOW_DOWN } from "../src/lib/handle";
import { resetStore } from "../src/lib/store";
import { POST } from "../src/app/api/brain/route";

process.env.HASH_SECRET = "test-hash-secret";
delete process.env.OPENAI_API_KEY;

beforeEach(() => {
  resetRateLimits();
  resetStore();
});

describe("rate limiter", () => {
  it("allows up to the limit, then blocks until the window passes", async () => {
    const t0 = 1_000_000;
    for (let i = 0; i < 3; i++) expect((await rateLimit("k", 3, HOUR, t0 + i)).ok).toBe(true);
    const blocked = await rateLimit("k", 3, HOUR, t0 + 10);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterS).toBeGreaterThan(3500);
    expect((await rateLimit("k", 3, HOUR, t0 + HOUR + 1)).ok).toBe(true);
  });
});

describe("per sender: 20 an hour", () => {
  it("checks 20, then sends one slow-down and stays quiet", async () => {
    const sent: string[] = [];
    const send = async (_c: string, t: string) => (sent.push(t), { ok: true, status: 200 });
    const msg = (i: number) => ({ eventId: `e${i}`, chatId: "c", sender: "+61400000001", text: "Running late", isGroup: false });
    for (let i = 0; i < 23; i++) await handleInbound(msg(i), send);
    expect(sent).toHaveLength(21);
    expect(sent[20]).toBe(SLOW_DOWN);
    expect(SLOW_DOWN).not.toMatch(/https?:|\.com|\.au/);
  });

  it("another sender is not affected", async () => {
    const sent: string[] = [];
    const send = async (_c: string, t: string) => (sent.push(t), { ok: true, status: 200 });
    for (let i = 0; i < 21; i++) await handleInbound({ eventId: `a${i}`, chatId: "c", sender: "+61400000001", text: "hi", isGroup: false }, send);
    await handleInbound({ eventId: "b", chatId: "d", sender: "+61400000002", text: "hi", isGroup: false }, send);
    expect(sent.at(-1)).not.toBe(SLOW_DOWN);
  });
});

describe("/api/brain: 300 an hour per IP", () => {
  const req = (ip: string) =>
    new Request("http://x/api/brain", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": `${ip}, 10.0.0.1` }, body: JSON.stringify({ text: "hello" }) });

  it("returns 429 with Retry-After on the 301st call", async () => {
    for (let i = 0; i < 300; i++) expect((await POST(req("203.0.113.7"))).status).toBe(200);
    const r = await POST(req("203.0.113.7"));
    expect(r.status).toBe(429);
    expect(Number(r.headers.get("retry-after"))).toBeGreaterThan(0);
    expect((await r.json()).error).toMatch(/Try again soon/);
    expect((await POST(req("198.51.100.9"))).status).toBe(200);
  });
});
