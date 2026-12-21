import { plainWords as pw } from "../src/lib/plain-words";
import { existsSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkMessage, checkMessageRules, elfLine, hasLink, shortReason } from "../src/lib/brain";
import { handleInbound, sealUrl, stickerUrl } from "../src/lib/handle";
import { sendText } from "../src/lib/linq";
import { SAMPLE_SCAMS } from "../src/lib/samples";
import { lastTurns, resetStore } from "../src/lib/store";
import { SCAM_SQUAD } from "../src/lib/villains";

process.env.HASH_SECRET = "test-hash-secret";
const PARCEL = "AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay";
const inbound = (text: string, eventId: string) => ({ eventId, chatId: "chat_i", sender: "+61400111222", text, isGroup: false });

// docs/PRD.md, "iMessage version of the same flow".
describe("reply 1: verdict and why, no links", () => {
  it("reads verdict, whose trick it is, the warning signs with their sources, then the one thing to do", () => {
    expect(checkMessageRules(PARCEL, { noLinks: true }).reply).toBe(
      [
        "🔴 NAUGHTY: reject it. Classic Bin Chicken: fake parcel fee.",
        elfLine("NAUGHTY", "AU", PARCEL),
        "Warning signs:",
        "1) the link imitates Australia Post (Scamwatch)",
        '2) "$1.99": asks for a small fee (Australia Post)',
        '3) "within 24h": pushes you to act fast (Scamwatch)',
        "Do this now: Don't tap the link or pay. Open the AusPost app yourself to check.",
      ].join("\n\n"),
    );
  });

  it.each(SAMPLE_SCAMS)("$label: verdict first, numbered warning signs, one action, no link", (s) => {
    const r = checkMessageRules(s.text, { noLinks: true });
    expect(r.reply).toMatch(/^(🔴 NAUGHTY: reject it\.|🟡 NOT SURE: if in doubt, don't\.)/);
    expect(r.reply).toMatch(/\n\nWarning signs:\n\n1\) .+\n\n(2\) .+\n\n)?(3\) .+\n\n)?Do this now: .+$/);
    expect(r.santa).toMatch(/^🎅 Santa's pick: reply [123] .+\n\nOr reply:\n\n[\s\S]+\n\nBLOCK to stop them texting you\n\nSTOP IT to go through every step$/);
    expect(hasLink(r.santa!)).toBe(false);
    expect(hasLink(r.reply)).toBe(false);
    expect(r.reply.length).toBeLessThanOrEqual(480);
    expect(r.reply).not.toMatch(/\bsafe(ly)?\b/i);
  });

  it("short reasons never carry a link, even from an AI-written reason", () => {
    expect(hasLink(shortReason("The link (auspost-redeliver.help) imitates Australia Post but isn't their real website."))).toBe(false);
    expect(hasLink(shortReason("Visit evil-site.com/now to confirm."))).toBe(false);
    expect(shortReason("A".repeat(200)).length).toBeLessThanOrEqual(60);
  });

  it("NICE stays calm and offers no steps", () => {
    const r = checkMessageRules("Running 10 min late, see you soon", { noLinks: true });
    expect(r.reply).toMatch(/^NICE: no red flags found\. That is not a guarantee\./);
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
    expect(sent[1]).toMatch(/^👉 Do this now:\n\n/u);
    expect(sent[2]).toMatch(/^🔎 Warning signs:/u);
    expect(sent[3]).toBe(pw("🎅 Santa's pick: reply 1 and I'll write your Scamwatch report.\n\nOr reply:\n\n2 for the real number and what to say\n\n3 to warn your family\n\nBLOCK to stop them texting you\n\nSTOP IT to go through every step"));
    expect(sent[4]).toBe(
      "🛑 Stop it:\n1) Don't tap the link or reply.\n2) Block the sender.\n3) Report it: scamwatch.gov.au and cyber.gov.au\n4) Check with the real Australia Post: the AusPost app or auspost.com.au.\n5) Already paid or shared details? Reply PAID for your bank's number. IDCARE: 1800 595 160.\nNot in Australia? US: reportfraud.ftc.gov. UK: forward the text to 7726 and report at reportfraud.police.uk.\n\nReply FAMILY and I'll write a warning for your group chat.",
    );
    expect(sent[5]).toContain("📌 Family heads-up from the Elf: a fake parcel fee text is going around.");
    expect(sent).toHaveLength(6);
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
    const r = checkMessageRules("STOP", { last });
    expect(r.command).not.toBe("STOP");
    expect(r.verdict).toBe("NAUGHTY"); // and it never turns the warning into a NICE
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

  it("points at the clean picture on the live site, one per verdict", () => {
    expect(sealUrl("NAUGHTY")).toBe("https://example.test/art/chat/seal-naughty.png");
    expect(sealUrl("NICE")).toBe("https://example.test/art/chat/seal-nice.png");
    expect(sealUrl("NOT_SURE")).toBe("https://example.test/art/chat/seal-not-sure.png");
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL; // local dev: no live site to point at, so no picture
    expect(sealUrl("NAUGHTY")).toBeUndefined();
  });

  it("never after the first reply of a chat, then after every verdict, never with a follow-up", async () => {
    const art: (string | string[] | undefined)[] = [];
    const send = async (_c: string, _t: string, _k: string, _s?: string, mediaUrl?: string | string[]) => (art.push(mediaUrl), { ok: true, status: 202 });
    await handleInbound(imsg("START", "a1"), send, undefined, quiet); // first reply: words only
    await handleInbound(imsg(PARCEL, "a2"), send, undefined, quiet);
    await handleInbound(imsg("STOP IT", "a3"), send, undefined, quiet);
    await handleInbound(imsg("Running late, see you soon", "a4"), send, undefined, quiet);
    // START, the verdict (with its seal), what to do, the clues, Santa's pick, STOP IT, a NICE verdict (with its seal)
    expect(art).toEqual([undefined, "https://example.test/art/chat/seal-naughty.png", undefined, undefined, undefined, undefined, "https://example.test/art/chat/seal-nice.png"]);
  });

  it("sends the words first, then the seal as a second message, over iMessage only", async () => {
    process.env.LINQ_API_KEY = "test-key";
    const sent: { parts: { type: string }[]; idempotency_key: string }[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_u: unknown, init?: RequestInit) => (sent.push(JSON.parse(String(init?.body)).message), new Response("{}", { status: 202 }))));
    await sendText("c", "words", "k1", "iMessage", "https://example.test/art/chat/seal-naughty.png");
    expect(sent.map((m) => m.parts.map((p) => p.type))).toEqual([["text"], ["media"]]);
    expect(sent.map((m) => m.idempotency_key)).toEqual(["k1", "k1-seal"]);
    sent.length = 0;
    await sendText("c", "words", "k2", "SMS", "https://example.test/art/chat/seal-naughty.png");
    expect(sent.map((m) => m.parts.map((p) => p.type))).toEqual([["text"]]);
  });

  it("a caught villain's sticker follows the seal, and only when that villain has one drawn", async () => {
    expect(stickerUrl({ key: "bin_chicken", name: "Bin Chicken", trick: "", excuse: "", sticker: "bin-chicken-caught.png" })).toBe("https://example.test/art/sticker/bin-chicken-caught.png");
    expect(stickerUrl({ key: "bin_chicken", name: "Bin Chicken", trick: "", excuse: "" })).toBeUndefined();
    expect(stickerUrl(undefined)).toBeUndefined();

    const art: (string | string[] | undefined)[] = [];
    const send = async (_c: string, _t: string, _k: string, _s?: string, mediaUrl?: string | string[]) => (art.push(mediaUrl), { ok: true, status: 202 });
    const withSticker: typeof checkMessage = async (text, ctx) => {
      const r = await checkMessage(text, ctx);
      return r.villain ? { ...r, villain: { ...r.villain, sticker: "bin-chicken-caught.png" } } : r;
    };
    await handleInbound(imsg("START", "s1"), send, withSticker, quiet);
    await handleInbound(imsg(PARCEL, "s2"), send, withSticker, quiet);
    await handleInbound(imsg("Running late, see you soon", "s3"), send, withSticker, quiet);
    // START, the verdict (seal then sticker), Santa's pick, a NICE verdict (seal only: nobody was caught)
    expect(art).toEqual([undefined, ["https://example.test/art/chat/seal-naughty.png", "https://example.test/art/sticker/bin-chicken-caught.png"], undefined, undefined, undefined, "https://example.test/art/chat/seal-nice.png"]);
  });

  it("sends the seal and the sticker as two messages after the words, and stops at the first that fails", async () => {
    process.env.LINQ_API_KEY = "test-key";
    const keys: string[] = [];
    let failSeal = false;
    vi.stubGlobal("fetch", vi.fn(async (_u: unknown, init?: RequestInit) => {
      const key: string = JSON.parse(String(init?.body)).message.idempotency_key;
      keys.push(key);
      return new Response("{}", { status: failSeal && key.endsWith("-seal") ? 500 : 202 });
    }));
    expect(await sendText("c", "words", "k1", "iMessage", ["https://example.test/a.gif", "https://example.test/b.png"])).toEqual({ ok: true, status: 202 });
    expect(keys).toEqual(["k1", "k1-seal", "k1-sticker"]);
    keys.length = 0;
    failSeal = true;
    expect(await sendText("c", "words", "k2", "iMessage", ["https://example.test/a.gif", "https://example.test/b.png"])).toEqual({ ok: true, status: 202 });
    expect(keys).toEqual(["k2", "k2-seal"]);
  });

  it("every sticker a villain names is a real file, so no broken picture is ever sent or shown", () => {
    for (const v of SCAM_SQUAD.filter((m) => m.sticker)) expect(existsSync(`public/art/sticker/${v.sticker}`), v.name).toBe(true);
  });

  it("a failed seal never changes the result: the words already arrived", async () => {
    process.env.LINQ_API_KEY = "test-key";
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    let n = 0;
    vi.stubGlobal("fetch", vi.fn(async () => {
      if (++n === 2) throw new Error("media endpoint down");
      return new Response("{}", { status: 202 });
    }));
    expect(await sendText("c", "words", "k1", "iMessage", "https://example.test/x.png")).toEqual({ ok: true, status: 202 });
    expect(n).toBe(2);
    vi.restoreAllMocks();
  });

  it("no seal if the words themselves were refused", async () => {
    process.env.LINQ_API_KEY = "test-key";
    const fetchMock = vi.fn(async () => new Response("{}", { status: 500 }));
    vi.stubGlobal("fetch", fetchMock);
    expect((await sendText("c", "words", "k1", "iMessage", "https://example.test/x.png")).ok).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
