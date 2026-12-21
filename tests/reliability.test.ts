import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hashSender, isStableId } from "../src/lib/hash";
import { FOGGED, handleInbound } from "../src/lib/handle";
import { resetStore } from "../src/lib/store";
import { AI_TIMEOUT_MS, llmCheck } from "../src/lib/llm";
import { SEND_TIMEOUT_MS, SIGNAL_TIMEOUT_MS, parseInbound, sendText, showWorking, signWebhook } from "../src/lib/linq";
import { processWebhook } from "../src/lib/webhook";
import { safeTurns } from "../src/lib/turns";

// docs/RELIABILITY.md: a broken or missing setting must never leave a texter without a reply.
const PHONE = "+61412345678";
const msg = (text: string, eventId = "evt_r1") => ({ eventId, chatId: "chat_r", sender: PHONE, text, isGroup: false });

describe("rule 8: a missing HASH_SECRET degrades instead of crashing", () => {
  const saved = process.env.HASH_SECRET;
  beforeEach(() => {
    resetStore();
    delete process.env.HASH_SECRET;
  });
  afterEach(() => {
    process.env.HASH_SECRET = saved;
  });

  it("still hashes, with a temporary id that is the same for the same sender", () => {
    const id = hashSender(PHONE);
    expect(id).toMatch(/^tmp_[0-9a-f]{24}$/);
    expect(hashSender("+61 412 345 678")).toBe(id);
    expect(id).not.toContain("412345678");
  });

  it("temporary ids never count as a real person for tracking", () => {
    expect(isStableId(hashSender(PHONE))).toBe(false);
    expect(isStableId(hashSender(PHONE, "a-real-secret"))).toBe(true);
  });

  it("the texter still gets a verdict", async () => {
    const sent: string[] = [];
    const out = await handleInbound(msg("AusPost: your parcel is on hold. Pay the $1.99 fee: auspost-redeliver.help/pay"), async (_chat, text) => {
      sent.push(text);
      return { ok: true, status: 200 };
    });
    expect(sent).toHaveLength(4); // the verdict, what to do, the clues, then Santa's pick
    expect(sent[0]).toContain("NAUGHTY");
    expect(out).toMatchObject({ who: expect.stringMatching(/^tmp_/) });
  });
});

describe("rule 4: any error still sends one fallback reply", () => {
  beforeEach(() => resetStore());
  const boom = async () => {
    throw new Error("brain fell over");
  };

  it("uses the exact line from the PRD, with no links", () => {
    expect(FOGGED).toBe("My magnifying glass fogged up. Send it again?");
    expect(FOGGED).not.toMatch(/https?:|\.com|\.au/);
  });

  it("sends the fallback once when the check throws", async () => {
    const sent: string[] = [];
    const out = await handleInbound(
      msg("anything", "evt_boom"),
      async (_chat, text) => {
        sent.push(text);
        return { ok: true, status: 200 };
      },
      boom,
    );
    expect(sent).toEqual([FOGGED]);
    expect(out).toMatchObject({ failed: true, sent: { ok: true } });
  });

  it("never throws, even if the fallback cannot be sent either", async () => {
    const out = await handleInbound(
      msg("anything", "evt_boom2"),
      async () => {
        throw new Error("network down");
      },
      boom,
    );
    expect(out).toMatchObject({ failed: true, sent: { ok: false } });
  });
});

describe("rule 4: every reply lands under 15 s", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.OPENAI_API_KEY;
    delete process.env.LINQ_API_KEY;
  });

  it("the worst case (slow AI then slow Linq) fits with 2 s to spare", () => {
    expect(AI_TIMEOUT_MS + SEND_TIMEOUT_MS).toBeLessThanOrEqual(13_000);
  });

  // A fetch that never answers until its abort signal fires.
  const hang = (_url: unknown, init?: RequestInit) =>
    new Promise<Response>((_resolve, reject) => init?.signal?.addEventListener("abort", () => reject(new Error("aborted"))));

  it("a hung AI call gives up and the rule layer answers", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    vi.stubGlobal("fetch", vi.fn(hang));
    const t = Date.now();
    expect(await llmCheck("hello", 50)).toBeUndefined();
    expect(Date.now() - t).toBeLessThan(1000);
  });

  it("the Linq send carries a timeout signal", async () => {
    process.env.LINQ_API_KEY = "test-key";
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await sendText("chat_1", "hi", "k1");
    const init = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1];
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });
});

describe("rule 2: the webhook refuses quietly, never with a 5xx", () => {
  const saved = process.env.LINQ_WEBHOOK_SECRET;
  afterEach(() => {
    if (saved === undefined) delete process.env.LINQ_WEBHOOK_SECRET;
    else process.env.LINQ_WEBHOOK_SECRET = saved;
    vi.restoreAllMocks();
  });
  const raw = JSON.stringify({ event_type: "message.received", event_id: "evt_q1", data: {} });
  const now = Math.floor(Date.now() / 1000);
  const signed = (secret: string) =>
    new Headers({ "webhook-id": "m1", "webhook-timestamp": String(now), "webhook-signature": signWebhook(raw, "m1", now, secret) });

  it("no LINQ_WEBHOOK_SECRET: 401, nothing scheduled, one log line without the message", async () => {
    delete process.env.LINQ_WEBHOOK_SECRET;
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    const schedule = vi.fn();
    const res = await processWebhook(raw, signed("whsec_aGVsbG8="), schedule);
    expect(res).toEqual({ status: 401, body: { error: "unauthorized" } });
    expect(schedule).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalledTimes(1);
    expect(String(log.mock.calls[0][0])).not.toContain("evt_q1");
  });

  it.each([
    ["a wrong signature", () => signed("whsec_d3Jvbmc=")],
    ["no signature headers", () => new Headers()],
    ["a stale timestamp", () => new Headers({ "webhook-id": "m1", "webhook-timestamp": String(now - 3600), "webhook-signature": "v1,abc" })],
  ])("%s: 401 with the same quiet body", async (_name, headers) => {
    process.env.LINQ_WEBHOOK_SECRET = "whsec_aGVsbG8=";
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    const res = await processWebhook(raw, headers(), vi.fn());
    expect(res).toEqual({ status: 401, body: { error: "unauthorized" } });
  });
});

describe("replies go back the way the person texted", () => {
  beforeEach(() => resetStore());
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.LINQ_API_KEY;
  });
  const payload = (service?: string) => ({
    event_type: "message.received",
    event_id: "evt_svc",
    data: { chat: { id: "chat_s", is_group: false }, direction: "inbound", sender_handle: { handle: PHONE, is_me: false }, parts: [{ type: "text", value: "START" }], ...(service ? { service } : {}) },
  });

  it("reads the service from the webhook", () => {
    expect(parseInbound(payload("iMessage"))?.service).toBe("iMessage");
    expect(parseInbound(payload("SMS"))?.service).toBe("SMS");
    expect(parseInbound(payload())?.service).toBeUndefined();
    expect(parseInbound(payload("carrier pigeon"))?.service).toBeUndefined();
  });

  it("an iMessage gets an iMessage back", async () => {
    const seen: (string | undefined)[] = [];
    await handleInbound(parseInbound(payload("iMessage"))!, async (_c, _t, _k, service) => {
      seen.push(service);
      return { ok: true, status: 202 };
    });
    expect(seen).toEqual(["iMessage"]);
  });

  it("asks Linq for iMessage in the request, and leaves SMS chats to Linq", async () => {
    process.env.LINQ_API_KEY = "test-key";
    const bodies: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_u: unknown, init?: RequestInit) => (bodies.push(String(init?.body)), new Response("{}", { status: 202 }))));
    await sendText("chat_s", "hi", "k1", "iMessage");
    await sendText("chat_s", "hi", "k2", "SMS");
    await sendText("chat_s", "hi", "k3");
    expect(JSON.parse(bodies[0]).message.preferred_service).toBe("iMessage");
    expect(JSON.parse(bodies[1]).message.preferred_service).toBeUndefined();
    expect(JSON.parse(bodies[2]).message.preferred_service).toBeUndefined();
  });
});

describe("rule 6: /api/turns never returns 500", () => {
  afterEach(() => vi.restoreAllMocks());

  it("a broken store gives an empty list and one log line", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    const turns = await safeTurns(async () => {
      throw new Error("redis down");
    });
    expect(turns).toEqual([]);
    expect(log).toHaveBeenCalledTimes(1);
  });

  it("a store that returns rubbish gives an empty list", async () => {
    expect(await safeTurns(async () => null as never)).toEqual([]);
  });

  it("a healthy store passes straight through", async () => {
    const turn = { at: "2026-12-13T00:00:00.000Z", direction: "in" as const, text: "hello" };
    expect(await safeTurns(async () => [turn])).toEqual([turn]);
  });
});

describe("Elf inspecting: read receipt and typing bubble at once", () => {
  beforeEach(() => resetStore());
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.LINQ_API_KEY;
  });

  it("signals before the reply is sent", async () => {
    const order: string[] = [];
    await handleInbound(
      msg("Running late, see you soon", "evt_t1"),
      async () => (order.push("reply"), { ok: true, status: 202 }),
      undefined,
      async () => void order.push("typing"),
    );
    expect(order).toEqual(["typing", "reply"]);
  });

  it("a failed typing call never costs the reply", async () => {
    const sent: string[] = [];
    await handleInbound(
      msg("Running late, see you soon", "evt_t2"),
      async (_c, text) => (sent.push(text), { ok: true, status: 202 }),
      undefined,
      async () => {
        throw new Error("typing endpoint down");
      },
    );
    expect(sent).toHaveLength(1);
    expect(sent[0]).toContain("NICE");
  });

  it("calls read and typing for iMessage, nothing for SMS, nothing without a key", async () => {
    const urls: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (u: unknown) => (urls.push(String(u)), new Response("{}", { status: 200 }))));
    await showWorking("chat_1", "iMessage"); // no key yet
    expect(urls).toEqual([]);
    process.env.LINQ_API_KEY = "test-key";
    await showWorking("chat_1", "SMS");
    expect(urls).toEqual([]);
    await showWorking("chat_1", "iMessage");
    expect(urls.map((u) => u.split("/").pop()).sort()).toEqual(["read", "typing"]);
  });

  it("the whole reply still fits under 15 s with the signal included", () => {
    expect(SIGNAL_TIMEOUT_MS + SEND_TIMEOUT_MS + 6000).toBeLessThanOrEqual(14_000);
  });
});
