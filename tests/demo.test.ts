import { beforeEach, describe, expect, it } from "vitest";
import { checkMessageRules, hasLink } from "../src/lib/brain";
import { resetCrowd, wallData } from "../src/lib/crowd";
import { DEMO_ITEMS, chatDemo } from "../src/lib/demo";
import { handleInbound } from "../src/lib/handle";
import { resetStore } from "../src/lib/store";

describe("the demo gallery data", () => {
  it("covers the ten scams Bella listed and two genuine messages", () => {
    expect(DEMO_ITEMS.map((d) => d.id)).toEqual(["auspost-parcel", "linkt-toll", "hi-mum", "mygov-refund", "commbank-alert", "fake-job", "crypto", "netflix", "amazon", "medicare", "nice-dinner", "nice-dentist"]);
  });
  it("every scam names the official source it is modelled on", () => {
    for (const d of DEMO_ITEMS.filter((x) => x.expected !== "NICE")) {
      expect(d.based_on).toMatch(/^(Scamwatch|ACMA|Services Australia|Australia Post)$/);
      expect(d.source_url).toMatch(/^https:\/\//);
    }
  });
});

describe("DEMO in a chat", () => {
  beforeEach(() => {
    resetStore();
    resetCrowd();
  });

  it("shows a link-free scam being caught, even as a first reply", () => {
    for (const turn of [0, 1, 2, 3]) {
      const d = chatDemo(turn);
      const r = checkMessageRules("demo", { noLinks: true, demoTurn: turn });
      expect(r.command).toBe("DEMO");
      expect(r.verdict).toBe("NAUGHTY");
      expect(r.reply).toContain(`🎬 Demo. Here is one like the scams ${d.based_on} warns about:`);
      expect(r.reply).toContain(d.text);
      expect(r.reply).toContain("Warning signs:");
      expect(hasLink(r.reply)).toBe(false);
      expect(r.santa).toMatch(/^🎅 Santa's pick/);
    }
  });

  it("the welcome offers it", () => {
    expect(checkMessageRules("START").reply).toContain("Or reply DEMO to see a real scam caught.");
    expect(hasLink(checkMessageRules("START").reply)).toBe(false);
  });

  it("gets Santa's pick and working follow-ups, but is never counted as a real scam or given a report page", async () => {
    process.env.HASH_SECRET = "test-secret";
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "example.test";
    const sent: string[] = [];
    const send = async (_c: string, t: string) => (sent.push(t), { ok: true, status: 202 });
    const msg = (text: string, eventId: string) => ({ eventId, chatId: "c1", sender: "+61400111222", text, isGroup: false, service: "iMessage" as const });
    await handleInbound(msg("START", "d1"), send, undefined, async () => undefined);
    await handleInbound(msg("DEMO", "d2"), send, undefined, async () => undefined);
    await handleInbound(msg("1", "d3"), send, undefined, async () => undefined);
    expect(sent[1]).toMatch(/^🎬 Demo\./);
    // the sample, the verdict, what to do, the clues, then the menu: each its own short message (21 Dec)
    expect(sent.slice(1, 6).map((t) => t.slice(0, 9))).toEqual(["🎬 Demo. ", expect.stringMatching(/^(🔴|🟡)/), expect.stringMatching(/^👉 Do/u), expect.stringMatching(/^🔎 Wa/u), expect.stringMatching(/^🎅/)]);
    expect(sent[5]).not.toContain("/r/");
    expect(sent[6]).toMatch(/^📝 Report Elf/);
    expect((await wallData()).caughtThisWeek).toBe(0);
    delete process.env.HASH_SECRET;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
  });
});
