import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hashSender, isStableId } from "../src/lib/hash";
import { FOGGED, handleInbound } from "../src/lib/handle";
import { resetStore } from "../src/lib/store";
import { AI_TIMEOUT_MS, llmCheck } from "../src/lib/llm";
import { SEND_TIMEOUT_MS, sendText } from "../src/lib/linq";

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
    expect(sent).toHaveLength(1);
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
