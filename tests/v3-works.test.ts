import { existsSync, readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import fixture from "./fixtures-linq-image.json";
import { checkMessageRules } from "../src/lib/brain";
import { elfMessages, elfPlan, QUICK_REPLIES } from "../src/lib/elf-replies";
import { handleInbound, HOLDING, PICTURE_ONLY } from "../src/lib/handle";
import { fetchInboundImage, isLinqUrl, parseInbound } from "../src/lib/linq";
import { tidy } from "../src/lib/ocr";
import { characterArt, NERD_ELF_SRC } from "../src/lib/art";
import { SOURCES } from "../src/lib/country";
import { EVAL_ITEMS } from "../src/lib/evalscore";
import { lastTurns, resetStore } from "../src/lib/store";
import { chatBubbles } from "../src/lib/webchat";

// v3.0.0 "It Works". Jay's phone test, 13 to 14 Dec 2026: "The message server can
// no longer read my photo upload. Where is the upload photo and the other pre
// scam options on the web chat?"
const SCAM = "AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay";
const quiet = async () => undefined;

describe("1. a photo sent in iMessage reaches the image reader", () => {
  beforeEach(() => {
    resetStore();
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "check-twice.vercel.app";
  });
  const msg = () => parseInbound(fixture)!;

  it("the parser finds the image part and logs only its shape", () => {
    const m = msg();
    expect(m.text).toBe("");
    expect(m.images).toEqual([{ url: fixture.data.parts[0].url, mime: "image/jpeg" }]);
    expect(m.shape).toEqual(["media:image/jpeg"]);
  });
  it("the older webhook version is parsed the same way", () => {
    const old = { event_type: "message.received", event_id: "evt_old", data: { chat_id: "c9", from: "+10000000000", message: { parts: fixture.data.parts } } };
    expect(parseInbound(old)?.images).toHaveLength(1);
  });
  it("a file that is not a picture is not sent to the reader", () => {
    const pdf = { ...fixture, data: { ...fixture.data, parts: [{ type: "media", mime_type: "application/pdf", filename: "bill.pdf", url: "https://cdn.linqapp.com/a/bill.pdf" }] } };
    expect(parseInbound(pdf)).toMatchObject({ media: true });
    expect(parseInbound(pdf)?.images).toBeUndefined();
  });
  it("the words in the picture are checked like a typed message", async () => {
    const sent: string[] = [];
    const seen: string[] = [];
    await handleInbound(msg(), async (_c, t) => (sent.push(t), { ok: true, status: 202 }), undefined, quiet, async (image) => (seen.push(image.url), SCAM));
    expect(seen).toEqual([fixture.data.parts[0].url]);
    expect(sent[0]).toContain("NAUGHTY");
    expect(sent).not.toContain(HOLDING); // a fast read needs no holding reply
  });
  it("a slow read gets the holding reply first and the verdict after", async () => {
    vi.useFakeTimers();
    const sent: string[] = [];
    const run = handleInbound(msg(), async (_c, t) => (sent.push(t), { ok: true, status: 202 }), undefined, quiet, () => new Promise((done) => setTimeout(() => done(SCAM), 5000)));
    await vi.advanceTimersByTimeAsync(3100);
    expect(sent).toEqual([HOLDING]);
    await vi.advanceTimersByTimeAsync(3000);
    await run;
    vi.useRealTimers();
    expect(sent[1]).toContain("NAUGHTY");
  });
  it("a picture that cannot be read gets the fallback reply. Nothing about it is kept or logged", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    const sent: string[] = [];
    await handleInbound(msg(), async (_c, t) => (sent.push(t), { ok: true, status: 202 }), undefined, quiet, async () => undefined);
    expect(sent).toEqual([PICTURE_ONLY]);
    const logged = log.mock.calls.flat().join(" ");
    log.mockRestore();
    for (const secret of ["cdn.linqapp.com", "IMG_0001", "+10000000000"]) {
      expect(logged).not.toContain(secret);
      expect(JSON.stringify(await lastTurns())).not.toContain(secret);
    }
    expect(logged).toContain("media:image/jpeg"); // the shape is logged. Nothing else
  });
  it("a reader that throws still ends in a reply", async () => {
    const sent: string[] = [];
    await handleInbound(msg(), async (_c, t) => (sent.push(t), { ok: true, status: 202 }), undefined, quiet, async () => { throw new Error("reader down"); });
    expect(sent).toEqual([PICTURE_ONLY]);
  });
  it("pictures are only ever downloaded from Linq", async () => {
    expect(isLinqUrl("https://cdn.linqapp.com/attachments/x.jpg")).toBe(true);
    for (const bad of ["https://evil.example/x.jpg", "http://cdn.linqapp.com/x.jpg", "https://linqapp.com.evil.example/x.jpg", "nonsense"]) expect(isLinqUrl(bad)).toBe(false);
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    expect(await fetchInboundImage({ url: "https://evil.example/x.jpg", mime: "image/jpeg" })).toBeUndefined();
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
  it("words broken across lines by the reader are joined back", () => {
    expect(tidy("AusPost: your parcel is on hold due to\nan unpaid $1.99 redelivery fee. Pay\nwithin 24h: auspost-redeliver.help/pay\n")).toBe(SCAM.replace("Pay within", "Pay within"));
    expect(tidy(" .. \n")).toBeUndefined();
  });
});

describe("2. one shared Elf brain for both chats", () => {
  beforeEach(() => {
    resetStore();
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "check-twice.vercel.app";
  });
  const cases = [EVAL_ITEMS.find((m) => m.id === 1)!, EVAL_ITEMS.find((m) => m.id === 2)!, EVAL_ITEMS.find((m) => m.id === 62)!];

  it.each(cases.map((c) => [c.id, c.text] as const))("eval case %i: iMessage sends the same words, seal and options as the web chat", async (_id, text) => {
    // iMessage, second message of a chat (the first may carry no link or picture).
    const texts: string[] = [];
    const art: string[] = [];
    const send = async (_c: string, t: string, _k: string, _s?: string, media?: string | string[]) => (texts.push(t), art.push(...[media ?? []].flat()), { ok: true, status: 202 });
    const from = (t: string, id: string) => ({ eventId: id, chatId: "c1", sender: "+61400000009", text: t, isGroup: false, service: "iMessage" as const });
    await handleInbound(from("START", "s0"), send, undefined, quiet);
    texts.length = 0;
    await handleInbound(from(text, "s1"), send, undefined, quiet);

    // Web chat: the same brain result turned into bubbles.
    const web = chatBubbles(checkMessageRules(text, { hint: "AU" }));
    const webTexts = web.filter((b) => b.kind === "text").map((b) => (b.kind === "text" ? b.text : ""));
    const webArt = web.filter((b) => b.kind === "image").map((b) => (b.kind === "image" ? b.src : ""));

    // Bit by bit, in the same order in both. iMessage adds only its sources, the agents line and its report link.
    const same = (t: string) => t.split("\n📜")[0].split("\n\nSee for yourself:")[0].split("\n\nChecked by")[0];
    expect(texts.map(same).filter((t) => t && !t.startsWith("See for yourself:"))).toEqual(webTexts);
    expect(texts.join("\n")).toContain("Checked by 5 Elf agents");
    expect(art.map((u) => u.replace("https://check-twice.vercel.app", "").replace("/art/chat/", "").replace(".png", ""))).toEqual(webArt.map((u) => u.replace("/art/gif/", "").replace(".gif", ""))); // the same seal. iMessage gets the clean still
  });
  it("the web chat's bubbles are the shared module's, and the quick replies are 1 2 3 BLOCK DEMO", () => {
    expect(chatBubbles).toBe(elfMessages);
    expect(QUICK_REPLIES.map((q) => q.send)).toEqual(["1", "2", "3", "BLOCK", "DEMO"]);
    const r = checkMessageRules(SCAM);
    for (const q of QUICK_REPLIES) expect(checkMessageRules(q.send, { last: r }).command).toBeTruthy();
    expect(elfPlan(checkMessageRules("1", { last: r })).seal).toBeUndefined(); // a follow up is words only on both
  });
});

describe("3. the web chat has the same options as iMessage", () => {
  const src = readFileSync("src/components/ElfChat.tsx", "utf8");
  it("quick replies, a photo upload and sample scams", () => {
    expect(src).toContain("QUICK_REPLIES");
    expect(src).toContain('aria-label="Upload a photo"');
    expect(src).toContain('type="file" accept="image/*"');
    // Bella. 21 Dec: fold the choices away so the whole chat shows, and put iMessage by Linq first inside.
    expect(src).toContain("Next: what to do");
    expect(src.indexOf("data-next-imessage")).toBeGreaterThan(0);
    expect(src.indexOf("data-next-imessage")).toBeLessThan(src.indexOf("data-step-through"));
    expect(src).toContain("Sample texts to send");
    expect(src).toContain("fake myGov email");
    expect(src).toContain("Step me through it");
    expect(src).toContain("samplesFor(country)");
  });
});

describe("4. Nerd Elf and clickable sources", () => {
  it("uses the Nerd Elf art when the file is in the repo, the Detective Elf until then", () => {
    expect(NERD_ELF_SRC).toBe(characterArt("nerd-elf") ?? "/art/elf-detective.png");
    expect(existsSync(`public${NERD_ELF_SRC}`)).toBe(true);
  });
  it("the sources panel shows a picture, never an emoji, and every source is a link that opens in a new tab", () => {
    const card = readFileSync("src/components/VerdictCard.tsx", "utf8");
    expect(card).toContain("data-nerd-elf");
    expect(card).not.toContain("🤓");
    expect(card).toContain('<a href={c.url} target="_blank" rel="noopener noreferrer"');
  });
  it("sources live in one file per country, each with a name, an exact https page and a checked date", () => {
    for (const c of ["au", "us", "uk"]) expect(existsSync(`data/sources/${c}.json`)).toBe(true);
    expect(SOURCES.OTHER).toEqual([]); // the rest of the world: no one country's agency is cited
    for (const list of [SOURCES.AU, SOURCES.US, SOURCES.UK]) {
      expect(list.length).toBeGreaterThan(0);
      for (const s of list) {
        expect(s.name).toBeTruthy();
        expect(new URL(s.url).protocol).toBe("https:");
        expect(new URL(s.url).pathname.length).toBeGreaterThan(1); // the exact page, not a home page
        expect(s.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });
  it("a US case shows only US sources and a UK case only UK sources", () => {
    const urls = (c: "AU" | "US" | "UK") => SOURCES[c].map((s) => s.url);
    const us = checkMessageRules("USPS: your package is on hold due to an unpaid $1.99 redelivery fee. Pay now: usps-redelivery-fee.com/pay");
    const uk = checkMessageRules("Royal Mail: your parcel is awaiting delivery. Please pay the £1.45 shipping fee: royalmail-redelivery.co/pay");
    for (const f of us.flags.filter((x) => x.url)) expect(urls("US")).toContain(f.url);
    for (const f of uk.flags.filter((x) => x.url)) expect(urls("UK")).toContain(f.url);
    for (const f of checkMessageRules(SCAM).flags.filter((x) => x.url)) expect(urls("AU")).toContain(f.url);
  });
});

describe("Plain Words: new v3.0 copy has no commas and no dashes", () => {
  it.each([["holding reply", HOLDING], ["fallback reply", PICTURE_ONLY], ...QUICK_REPLIES.map((q) => [q.label, q.label])] as [string, string][])("%s", (_name, copy) => {
    expect(copy).not.toMatch(/[,—–]| - /);
  });
});
