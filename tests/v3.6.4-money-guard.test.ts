import { describe, expect, it } from "vitest";
import cases from "../data/eval-agents.json";
import { checkMessageRules, mergeVerdict, moneyGuard } from "../src/lib/brain";
import { EVAL_ITEMS } from "../src/lib/evalscore";
import { hasCommaOrDash } from "../src/lib/plain-words";

// PRD agents section 7 and safety rules S2 and S6. Thirty made up cases: the verdict. the country and the villain together.
type Case = { n: number; text: string; country: "AU" | "US" | "UK" | "OTHER"; verdicts: string[]; villain?: string; why: string };
const CASES = (cases.items as Case[]).filter((c) => c.text); // row 26 is a picture with no words: the picture path covers it

describe("v3.6.4 agent cases: every row", () => {
  it("has thirty four rows", () => expect(cases.items).toHaveLength(34));
  it.each(CASES)("#$n $why: $text", (c) => {
    const r = checkMessageRules(c.text, { hint: c.country });
    expect([c.n, r.verdict]).toEqual([c.n, expect.stringMatching(new RegExp(`^(${c.verdicts.join("|")})$`))]);
    expect([c.n, r.country]).toEqual([c.n, c.country]);
    if (c.villain) expect([c.n, r.villain?.name]).toEqual([c.n, c.villain]);
    for (const copy of [r.reply, r.risk ?? "", ...r.reasons]) expect([copy, hasCommaOrDash(copy)]).toEqual([copy, false]);
  });
  it("the US parcel case never cites Australia Post", () => {
    const r = checkMessageRules(CASES.find((c) => c.n === 8)!.text, { hint: "US" });
    expect(JSON.stringify(r.flags)).not.toMatch(/Australia Post|Scamwatch/);
  });
});

describe("S2 money guard: a money ask is never NICE", () => {
  it.each(["Send money to me asap, I'm broke", "Mum can you send me the money for the excursion, its due today", "Can you lend me some money", "Mate can you PayID me $200 till Friday, lost my wallet", "Can you transfer $300 to me", "Please send $50 for the tickets", "I need money for rent"])("%s", (text) => {
    expect(checkMessageRules(text).verdict).not.toBe("NICE");
  });
  it("pressure. secrecy. an authority or gift card codes make it NAUGHTY", () => {
    for (const text of ["IRS: You owe $900, send it by Zelle to 555 0100", "Grandma it's me. I'm in trouble and need bail money. Don't tell Mum", "Can you grab 3 Apple gift cards for the office and send me the codes", "I got a parcel from Sagawa for $1.99 and need to pay $10 for return parcel"]) expect([text, checkMessageRules(text).verdict]).toEqual([text, "NAUGHTY"]);
  });
  it("does not fire on ordinary talk about money", () => {
    for (const text of ["I owe you a coffee", "I'll transfer $50 for dinner tonight", "Thanks for sending the photos", "Paid the rent this morning", "Can you send me the address?", "Your one time code is 482913. Do not share it with anyone."]) expect([text, checkMessageRules(text).verdict]).toEqual([text, "NICE"]);
  });
  it("no genuine message in the 113 labelled texts is flagged. except the one that asks for money: NOT SURE", () => {
    for (const m of EVAL_ITEMS.filter((x) => x.label === "real")) expect([m.text.slice(0, 50), checkMessageRules(m.text).verdict]).toEqual([m.text.slice(0, 50), (m as { money_ask?: boolean }).money_ask ? "NOT_SURE" : "NICE"]);
  });
  it("a bare order to send money in a hurry is NAUGHTY (audit. 16 Dec)", () => {
    expect(checkMessageRules("Send money to me asap").verdict).toBe("NAUGHTY");
    expect(checkMessageRules("IRS: You owe $900 send it by Zelle").verdict).toBe("NAUGHTY");
  });
  it("moneyGuard lifts a NICE from anywhere to NOT SURE when the message asks for money", () => {
    expect(moneyGuard("NICE", "Send money to me asap, I'm broke")).toBe("NOT_SURE");
    expect(moneyGuard("NICE", "Dinner at 7?")).toBe("NICE");
    expect(moneyGuard("NAUGHTY", "Dinner at 7?")).toBe("NAUGHTY");
  });
});

describe("S6 the AI layer can only make a verdict stricter", () => {
  it("never softens the rules", () => {
    expect(mergeVerdict("NAUGHTY", "NICE")).toBe("NAUGHTY");
    expect(mergeVerdict("NOT_SURE", "NICE")).toBe("NOT_SURE");
    expect(mergeVerdict("NICE", "NOT_SURE")).toBe("NOT_SURE");
    expect(mergeVerdict("NICE", "NAUGHTY")).toBe("NAUGHTY");
    expect(mergeVerdict("NOT_SURE", "NAUGHTY")).toBe("NAUGHTY");
  });
});
