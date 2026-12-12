import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkMessageRules, hasLink, shortReason } from "../src/lib/brain";
import { handleInbound, sealUrl } from "../src/lib/handle";
import { sendText } from "../src/lib/linq";
import { SAMPLE_SCAMS } from "../src/lib/samples";
import { lastTurns, resetStore } from "../src/lib/store";

process.env.HASH_SECRET = "test-hash-secret";
const PARCEL = "AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay";
const inbound = (text: string, eventId: string) => ({ eventId, chatId: "chat_i", sender: "+61400111222", text, isGroup: false });

// docs/PRD.md, "iMessage version of the same flow".
describe("reply 1: verdict and why, no links", () => {
  it("reads verdict, whose trick it is, three short reasons, then the STOP IT offer", () => {
    expect(checkMessageRules(PARCEL, { noLinks: true }).reply).toBe(
      "🔴 NAUGHTY: reject it. Classic Bin Chicken: fake parcel fee. Why: 1) the link imitates Australia Post 2) asks for a small fee 3) pushes you to act fast. Reply STOP IT for the steps.",
    );
  });

  it.each(SAMPLE_SCAMS)("$label: verdict first, a numbered Why, no link, one short bubble", (s) => {
    const r = checkMessageRules(s.text, { noLinks: true });
    expect(r.reply).toMatch(/^(🔴 NAUGHTY: reject it\.|🟡 NOT SURE: if in doubt, don't\.)/);
    expect(r.reply).toMatch(/Why: 1\) .+ 2\) .+ 3\) .+\. Reply STOP IT for the steps\.$/);
    expect(hasLink(r.reply)).toBe(false);
    expect(r.reply.length).toBeLessThanOrEqual(320);
    expect(r.reply).not.toMatch(/\bsafe(ly)?\b/i);
  });

  it("short reasons never carry a link, even from an AI-written reason", () => {
    expect(hasLink(shortReason("The link (auspost-redeliver.help) imitates Australia Post but isn't their real website."))).toBe(false);
    expect(hasLink(shortReason("Visit evil-site.com/now to confirm."))).toBe(false);
    expect(shortReason("A".repeat(200)).length).toBeLessThanOrEqual(60);
  });

  it("NICE stays calm and offers no steps", () => {
    const r = checkMessageRules("Running 10 min late, see you soon", { noLinks: true });
    expect(r.reply).toMatch(/^🟢 NICE: no red flags found\./);
    expect(r.reply).not.toContain("STOP IT");
  });
});

describe("reply 2: STOP IT sends the steps", () => {
  beforeEach(() => resetStore());

  it("the full chat: scam, STOP IT, FAMILY", async () => {
    const sent: string[] = [];
    const send = async (_c: string, text: string) => (sent.push(text), { ok: true, status: 200 });
    await handleInbound(inbound(PARCEL, "i1"), send);
    await handleInbound(inbound("Stop it", "i2"), send);
    await handleInbound(inbound("FAMILY", "i3"), send);

    expect(hasLink(sent[0])).toBe(false);
    expect(sent[1]).toBe(
      "🛑 Stop it:\n1) Don't tap the link or reply.\n2) Block the sender.\n3) Report it: scamwatch.gov.au and cyber.gov.au\n4) Check with the real Australia Post: the AusPost app or auspost.com.au.\n5) Already paid or shared details? Call your bank now. IDCARE: 1800 595 160.\n\nReply FAMILY and I'll write a warning for your group chat.",
    );
    expect(sent[2]).toContain("📌 Family heads-up from the Elf: a fake parcel fee text is going around.");
    expect(sent).toHaveLength(3);
  });

  it("the public mirror never shows a phone number, not even the helpline in our own reply", async () => {
    const send = async () => ({ ok: true, status: 200 });
    await handleInbound(inbound(PARCEL, "m1"), send);
    await handleInbound(inbound("STOP IT", "m2"), send);
    const json = JSON.stringify(await lastTurns());
    expect(json).toContain("Stop it");
    expect(json).not.toMatch(/\d{4} \d{3} \d{3}/);
    expect(json).not.toContain("400111222");
  });

  it("with no known brand, step 4 still says how to check", () => {
    const last = checkMessageRules("Congrats! You've been selected for a remote job paying $450/day. Reply YES on WhatsApp");
    expect(checkMessageRules("STOP IT", { last }).reply).toContain("4) Call the real company on a number you find yourself");
  });

  it("STOP IT before any check just explains what to send", () => {
    expect(checkMessageRules("STOP IT").command).toBe("HELP");
  });

  it("a bare STOP is not treated as the checklist", () => {
    const last = checkMessageRules(PARCEL);
    expect(checkMessageRules("STOP", { last }).command).toBeUndefined();
  });
});

describe("Bella's seal art in the chat", () => {
  beforeEach(() => {
    resetStore();
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "example.test";
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    delete process.env.LINQ_API_KEY;
  });
  const quiet = async () => undefined;
  const imsg = (text: string, eventId: string) => ({ ...inbound(text, eventId), service: "iMessage" as const });

  it("points at a PNG on the live site, one per verdict", () => {
    expect(sealUrl("NAUGHTY")).toBe("https://example.test/art/chat/seal-naughty.png");
    expect(sealUrl("NICE")).toBe("https://example.test/art/chat/seal-nice.png");
    expect(sealUrl("NOT_SURE")).toBe("https://example.test/art/chat/seal-not-sure.png");
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL; // local dev: no live site to point at, so no picture
    expect(sealUrl("NAUGHTY")).toBeUndefined();
  });

  it("never in the first reply of a chat, then with every verdict, never with a follow-up", async () => {
    const art: (string | undefined)[] = [];
    const send = async (_c: string, _t: string, _k: string, _s?: string, mediaUrl?: string) => (art.push(mediaUrl), { ok: true, status: 202 });
    await handleInbound(imsg("START", "a1"), send, undefined, quiet); // first reply: words only
    await handleInbound(imsg(PARCEL, "a2"), send, undefined, quiet);
    await handleInbound(imsg("STOP IT", "a3"), send, undefined, quiet);
    await handleInbound(imsg("Running late, see you soon", "a4"), send, undefined, quiet);
    expect(art).toEqual([undefined, "https://example.test/art/chat/seal-naughty.png", undefined, "https://example.test/art/chat/seal-nice.png"]);
  });

  it("sends the picture first, then the words, over iMessage only", async () => {
    process.env.LINQ_API_KEY = "test-key";
    const bodies: { parts: { type: string }[] }[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_u: unknown, init?: RequestInit) => (bodies.push(JSON.parse(String(init?.body)).message), new Response("{}", { status: 202 }))));
    await sendText("c", "words", "k1", "iMessage", "https://example.test/art/chat/seal-naughty.png");
    await sendText("c", "words", "k2", "SMS", "https://example.test/art/chat/seal-naughty.png");
    expect(bodies[0].parts.map((p) => p.type)).toEqual(["media", "text"]);
    expect(bodies[1].parts.map((p) => p.type)).toEqual(["text"]);
  });

  it("if Linq refuses the picture, the words still go out on their own", async () => {
    process.env.LINQ_API_KEY = "test-key";
    const calls: { parts: { type: string }[]; idempotency_key: string }[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_u: unknown, init?: RequestInit) => {
      const m = JSON.parse(String(init?.body)).message;
      calls.push(m);
      return new Response("{}", { status: m.parts.length > 1 ? 400 : 202 });
    }));
    const out = await sendText("c", "words", "k1", "iMessage", "https://example.test/x.png");
    expect(out).toEqual({ ok: true, status: 202 });
    expect(calls.map((c) => c.parts.map((p) => p.type))).toEqual([["media", "text"], ["text"]]);
    expect(calls[1].idempotency_key).toBe("k1-words");
  });

  it("if the picture send gets no answer, the retry reuses the key so nobody gets it twice", async () => {
    process.env.LINQ_API_KEY = "test-key";
    const keys: string[] = [];
    let first = true;
    vi.stubGlobal("fetch", vi.fn(async (_u: unknown, init?: RequestInit) => {
      keys.push(JSON.parse(String(init?.body)).message.idempotency_key);
      if (first) {
        first = false;
        throw new Error("timeout");
      }
      return new Response("{}", { status: 202 });
    }));
    await sendText("c", "words", "k9", "iMessage", "https://example.test/x.png");
    expect(keys).toEqual(["k9", "k9"]);
  });
});
