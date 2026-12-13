import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setKvForTests, type Kv } from "../src/lib/redis";
import { addTurn, getLast, isFirstContact, lastTurns, markSeen, resetStore, setLast } from "../src/lib/store";
import { rateLimit, resetRateLimits } from "../src/lib/ratelimit";
import { handleInbound } from "../src/lib/handle";

process.env.HASH_SECRET = "test-hash-secret";

// A tiny in-test Redis: just the commands the app uses.
function fakeKv() {
  const data = new Map<string, unknown>();
  const kv = {
    data,
    async set(key: string, value: unknown, opts?: { nx?: boolean }) {
      if (opts?.nx && data.has(key)) return null;
      data.set(key, value);
      return "OK";
    },
    async get(key: string) {
      return data.get(key) ?? null;
    },
    async lpush(key: string, value: unknown) {
      const list = (data.get(key) as unknown[]) ?? [];
      list.unshift(value);
      data.set(key, list);
      return list.length;
    },
    async ltrim(key: string, start: number, stop: number) {
      data.set(key, ((data.get(key) as unknown[]) ?? []).slice(start, stop + 1));
      return "OK";
    },
    async lrange(key: string, start: number, stop: number) {
      return ((data.get(key) as unknown[]) ?? []).slice(start, stop + 1);
    },
    async incr(key: string) {
      const n = ((data.get(key) as number) ?? 0) + 1;
      data.set(key, n);
      return n;
    },
    async pexpire() {
      return 1;
    },
  };
  return kv as typeof kv & Kv;
}
const brokenKv = new Proxy({}, { get: () => async () => Promise.reject(new Error("redis down")) }) as Kv;
const turn = (text: string) => ({ at: new Date().toISOString(), direction: "in" as const, text });

beforeEach(() => {
  resetStore();
  resetRateLimits();
});
afterEach(() => {
  setKvForTests(null);
  vi.restoreAllMocks();
});

describe("shared store (Redis)", () => {
  it("survives a restart: memory is wiped, Redis still remembers", async () => {
    const kv = fakeKv();
    setKvForTests(kv);
    expect(await markSeen("evt_1")).toBe(true);
    expect(await isFirstContact("u_abc")).toBe(true);
    await setLast("u_abc", { verdict: "NAUGHTY", scam_type: "parcel_fee", brand: "auspost" });
    await addTurn(turn("one"));

    resetStore(); // a cold start

    expect(await markSeen("evt_1")).toBe(false);
    expect(await isFirstContact("u_abc")).toBe(false);
    expect(await getLast("u_abc")).toEqual({ verdict: "NAUGHTY", scam_type: "parcel_fee", brand: "auspost" });
    expect((await lastTurns()).map((t) => t.text)).toEqual(["one"]);
  });

  it("keeps only the last 5 turns, oldest first", async () => {
    setKvForTests(fakeKv());
    for (let i = 1; i <= 7; i++) await addTurn(turn(`t${i}`));
    expect((await lastTurns()).map((t) => t.text)).toEqual(["t3", "t4", "t5", "t6", "t7"]);
  });

  it("STOP IT still knows the scam after a restart between the two texts", async () => {
    setKvForTests(fakeKv());
    const sent: string[] = [];
    const send = async (_c: string, text: string) => (sent.push(text), { ok: true, status: 202 });
    const from = (text: string, eventId: string) => ({ eventId, chatId: "c1", sender: "+61400999888", text, isGroup: false });
    await handleInbound(from("AusPost: your parcel is on hold. Pay the $1.99 fee: auspost-redeliver.help/pay", "s1"), send, undefined, async () => undefined);
    resetStore();
    await handleInbound(from("STOP IT", "s2"), send, undefined, async () => undefined);
    expect(sent[1]).toContain("Santa's pick");
    expect(sent[2]).toContain("Check with the real Australia Post");
  });

  it("never stores a raw phone number", async () => {
    const kv = fakeKv();
    setKvForTests(kv);
    await handleInbound({ eventId: "p1", chatId: "c1", sender: "+61400999888", text: "Call me on 0412 345 678", isGroup: false }, async () => ({ ok: true, status: 202 }), undefined, async () => undefined);
    const everything = JSON.stringify([...kv.data.entries()]);
    expect(everything).not.toContain("61400999888");
    expect(everything).not.toMatch(/0412 ?345 ?678/);
  });

  it("rate limits are counted in Redis and stay on", async () => {
    setKvForTests(fakeKv());
    const results = [];
    for (let i = 0; i < 4; i++) results.push(await rateLimit("ip:1", 3, 60_000, 1_000_000));
    expect(results.map((r) => r.ok)).toEqual([true, true, true, false]);
    expect(results[3].retryAfterS).toBeGreaterThan(0);
  });
});

describe("Redis down: fall back to memory, never throw", () => {
  it("dedupe, first contact, last check, turns and limits all keep working", async () => {
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    setKvForTests(brokenKv);
    expect(await markSeen("evt_2")).toBe(true);
    expect(await markSeen("evt_2")).toBe(false);
    expect(await isFirstContact("u_x")).toBe(true);
    expect(await isFirstContact("u_x")).toBe(false);
    await setLast("u_x", { verdict: "NOT_SURE", scam_type: "suspicious_link" });
    expect(await getLast("u_x")).toMatchObject({ verdict: "NOT_SURE" });
    await addTurn(turn("still here"));
    expect((await lastTurns()).map((t) => t.text)).toEqual(["still here"]);
    expect((await rateLimit("ip:2", 1, 60_000)).ok).toBe(true);
    expect((await rateLimit("ip:2", 1, 60_000)).ok).toBe(false);
  });

  it("a texter still gets a verdict", async () => {
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    setKvForTests(brokenKv);
    const sent: string[] = [];
    await handleInbound({ eventId: "d1", chatId: "c1", sender: "+61400999888", text: "Running late, see you soon", isGroup: false }, async (_c, text) => (sent.push(text), { ok: true, status: 202 }), undefined, async () => undefined);
    expect(sent[0]).toContain("NICE");
  });
});
