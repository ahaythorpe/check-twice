import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { checkMessageRules } from "../src/lib/brain";
import { handleInbound, NEW_HERE } from "../src/lib/handle";

const verdict = (t: string) => checkMessageRules(t).verdict;

describe("fake boss and favour openers are never NICE", () => {
  it.each(["Hi, the boss is arranging a meeting. Are you free?", "Are you free right now?", "I need a favour", "Hello, are you available? I need a quick favour, I'm in a meeting", "Hi this is my new number"])("%s", (t) => {
    expect(verdict(t)).not.toBe("NICE");
  });
  it("plans with a time and place are still NICE", () => {
    for (const t of ["Are you free on Saturday for dinner at ours?", "See you at 7 for dinner", "Dinner at 7 tonight? Mum is bringing dessert"]) expect([t, verdict(t)]).toEqual([t, "NICE"]);
  });
});

describe("cut off messages", () => {
  it("a message that stops at a colon or is only a company name is NOT SURE and asks for the whole thing", () => {
    for (const t of ["Your parcel is waiting:", "AusPost:", "Click here to see your refund..."]) {
      const r = checkMessageRules(t);
      expect([t, r.verdict]).toEqual([t, "NOT_SURE"]);
      expect(r.reasons.join(" ")).toContain("Send me the whole thing");
    }
  });
});

describe("risky link endings are never NICE", () => {
  it.each(["cheap shoes at bigdeals.xyz", "win now at prize.click", "new offers on deals.top"])("%s", (t) => expect(verdict(t)).not.toBe("NICE"));
});

describe("the NICE reply", () => {
  const r = checkMessageRules("See you at 7 for dinner");
  it("uses the agreed words and no green emoji", () => {
    expect(r.reply).toMatch(/^NICE: no red flags found\. That is not a guarantee\. If it asks for money or details/);
    expect(r.reply).not.toMatch(/🟢/u);
    expect(readFileSync("src/lib/brain.ts", "utf8")).not.toMatch(/🟢 NICE/u);
  });
});

describe("texting without START first", () => {
  it("the message is still checked and gets one line on how to begin. with no link", async () => {
    process.env.HASH_SECRET ??= "test-secret";
    const sent: string[] = [];
    const out = await handleInbound({ eventId: "e-new-" + Date.now(), chatId: "c1", sender: "+61400000" + Math.floor(Math.random() * 900 + 100), text: "See you at 7 for dinner", isGroup: false }, async (_c, text) => (sent.push(text), { ok: true, status: 200 }), undefined, async () => undefined);
    expect("result" in out ? out.result?.verdict : undefined).toBe("NICE");
    expect(sent[0]).toContain("NICE: no red flags found");
    expect(sent[0]).toContain(NEW_HERE);
    expect(NEW_HERE).not.toMatch(/https?:|\.(com|au|app)\b|,/);
  });
});

// Bella. 15 Dec: in iMessage "can I have the pre filled message options like the examples. and the option to upload a photo".
describe("samples by reply word. for iMessage where there are no buttons", () => {
  it("the welcome lists three sample words. DEMO and says a photo can be sent", () => {
    const w = checkMessageRules("START", { noLinks: true }).reply;
    expect(w).toContain("Or reply PARCEL. MUM or TOLL to try a sample.");
    expect(w).toContain("Or reply DEMO to see a real scam caught.");
    expect(w).toContain("Send the picture and I will read it.");
    expect(w).not.toMatch(/https?:|\.(com|au|help|info)\b/); // a first reply carries no link
  });
  it.each([["PARCEL", "parcel_fee"], ["parcel fee", "parcel_fee"], ["Mum", "family_impersonation"], ["TOLL", "toll_fine"]])("%s runs that sample and stamps it NAUGHTY", (word, type) => {
    const r = checkMessageRules(word);
    expect(r.command).toBe("DEMO");
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.scam_type).toBe(type);
    expect(r.reply).toMatch(/^🎬 Sample\. This one is made up:/u);
  });
  it("uses the person's country: MOM and BANK in the US", () => {
    expect(checkMessageRules("MOM", { country: "US" }).reply).toContain("Hi Mom");
    expect(checkMessageRules("BANK", { country: "US" }).verdict).toBe("NAUGHTY");
    expect(checkMessageRules("START", { country: "US" }).reply).toContain("PARCEL. MOM or BANK");
  });
  it("a real message that only starts with one of those words is checked as usual", () => {
    expect(checkMessageRules("Parcel arriving tomorrow between 9 and 5").command).toBeUndefined();
  });
});
