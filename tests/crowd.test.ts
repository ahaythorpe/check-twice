import { beforeEach, describe, expect, it } from "vitest";
import { checkMessageRules } from "../src/lib/brain";
import { askedAmount, crowdLine, fingerprint, recordCheck, resetCrowd, safeWall, wallData } from "../src/lib/crowd";
import { handleInbound } from "../src/lib/handle";
import { hashSender } from "../src/lib/hash";
import { resetStore } from "../src/lib/store";

// docs/NEXT_BUILD.md item 10: counted from real checks, hashed ids only.
const PARCEL = "AusPost: your parcel is on hold. Pay the $1.99 fee within 24h: auspost-redeliver.help/pay";
const HI_MUM = "Hi Mum, I dropped my phone, this is my new number. Can you help me pay a bill today?";
const id = (n: number) => `u_${String(n).padStart(24, "0")}`;

describe("fingerprints and amounts", () => {
  it("uses the fake link when there is one, shown broken so it can't be tapped", () => {
    expect(fingerprint(checkMessageRules(PARCEL))).toEqual({ key: "d:auspost-redeliver.help", kind: "link", label: "auspost-redeliver[.]help" });
  });
  it("falls back to the kind of scam, and NICE has none", () => {
    expect(fingerprint(checkMessageRules(HI_MUM))).toMatchObject({ key: "t:family_impersonation:", kind: "type" });
    expect(fingerprint(checkMessageRules("Running late, see you soon"))).toBeUndefined();
  });
  it("reads the amount asked, only for NAUGHTY, and ignores silly numbers", () => {
    expect(askedAmount(PARCEL, "NAUGHTY")).toBe(1.99);
    expect(askedAmount("Pay $1,240 now", "NAUGHTY")).toBe(1240);
    expect(askedAmount(PARCEL, "NOT_SURE")).toBeUndefined();
    expect(askedAmount("Win $5,000,000 today", "NAUGHTY")).toBeUndefined();
  });
});

describe("counting people", () => {
  beforeEach(() => resetCrowd());
  const parcel = checkMessageRules(PARCEL);

  it("counts different people once each, and the same person only once", async () => {
    expect((await recordCheck(id(1), PARCEL, parcel)).people).toBe(1);
    expect((await recordCheck(id(1), PARCEL, parcel)).people).toBe(1);
    expect((await recordCheck(id(2), PARCEL, parcel)).people).toBe(2);
    const { people, fp } = await recordCheck(id(3), PARCEL, parcel);
    expect(crowdLine(people, fp)).toBe("👥 3 people sent me this same fake link today.");
    expect(crowdLine(1, fp)).toBeUndefined();
  });

  it("temporary ids (no HASH_SECRET) never count as people", async () => {
    await recordCheck("tmp_abc", PARCEL, parcel);
    expect((await wallData()).caughtThisWeek).toBe(0);
  });

  it("the wall: real counts, amount counted once per person, no message text or ids", async () => {
    await recordCheck(id(1), PARCEL, parcel);
    await recordCheck(id(1), PARCEL, parcel);
    await recordCheck(id(2), PARCEL, parcel);
    await recordCheck(id(3), HI_MUM, checkMessageRules(HI_MUM));
    const wall = await wallData();
    expect(wall.caughtThisWeek).toBe(3);
    expect(wall.askedThisWeek).toBe(3.98);
    expect(wall.scamOfDay).toEqual({ what: "fake parcel fee", label: "auspost-redeliver[.]help", people: 2 });
    expect(wall.recent).toHaveLength(3);
    const json = JSON.stringify(wall);
    expect(json).not.toContain("u_0000");
    expect(json).not.toContain("parcel is on hold");
    expect(json).not.toContain("auspost-redeliver.help"); // only the broken-up form
  });

  it("an empty wall is honest zeros, and a storage error never breaks the page", async () => {
    expect(await wallData()).toEqual({ recent: [], caughtThisWeek: 0, askedThisWeek: 0 });
    expect(await safeWall(async () => Promise.reject(new Error("down")))).toEqual({ recent: [], caughtThisWeek: 0, askedThisWeek: 0 });
  });
});

describe("the crowd line in a reply", () => {
  beforeEach(() => {
    resetCrowd();
    resetStore();
    process.env.HASH_SECRET = "test-secret";
  });

  it("appears for the second person, not the first, and keeps the reply link-free", async () => {
    const sent: string[] = [];
    const send = async (_c: string, t: string) => (sent.push(t), { ok: true, status: 202 });
    const msg = (sender: string, eventId: string) => ({ eventId, chatId: `c-${sender}`, sender, text: PARCEL, isGroup: false });
    await handleInbound(msg("+61400000001", "e1"), send, undefined, async () => undefined);
    await handleInbound(msg("+61400000002", "e2"), send, undefined, async () => undefined);
    const first = sent.findIndex((t) => t.startsWith("🎅")); // everything before the first menu went to the first person
    expect(sent.slice(0, first).join("\n")).not.toContain("👥");
    const second = sent.slice(first + 1).join("\n");
    expect(second).toContain("👥 2 people sent me this same fake link today.");
    expect(second).not.toContain("auspost-redeliver.help");
    expect(hashSender("+61400000001")).toMatch(/^u_/);
    delete process.env.HASH_SECRET;
  });
});
