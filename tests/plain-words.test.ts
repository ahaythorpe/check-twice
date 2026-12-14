import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "../src/lib/brain";
import { EVAL_ITEMS } from "../src/lib/evalscore";
import { hasCommaOrDash, plainWords } from "../src/lib/plain-words";
import { samplesFor } from "../src/lib/samples";
import { stopSteps } from "../src/lib/stopit";
import { bankReply, whichBankReply, ALL_BANKS } from "../src/lib/agents";
import { HOLDING, PICTURE_ONLY } from "../src/lib/handle";

// Plain Words: no commas and no dashes in anything the app says. Words quoted
// from the person's message or from a source stay exactly as written.
describe("plainWords", () => {
  it("turns commas and dashes into full stops and keeps quotes exact", () => {
    expect(plainWords("Don't click, don't pay.")).toBe("Don't click. Don't pay.");
    expect(plainWords("It is fake — do not tap it")).toBe("It is fake. Do not tap it");
    expect(plainWords('1) "Hi Mum, new number": an unknown number, claiming to be family')).toBe('1) "Hi Mum, new number": an unknown number. Claiming to be family');
    expect(plainWords("Done.. Next")).toBe("Done. Next");
    expect(plainWords("one-tap buttons")).toBe("one-tap buttons"); // a hyphen inside a word is not a dash
  });
});

describe("no commas or dashes in what the Elf says", () => {
  const followUps = ["STOP IT", "1", "2", "3", "BLOCK", "PAID", "OTHER", "KNOWN", "UNKNOWN"];
  const texts = [...EVAL_ITEMS.map((m) => m.text), ...(["AU", "US", "UK"] as const).flatMap((c) => samplesFor(c).map((s) => s.text))];
  it("every verdict, reason, Santa's pick and checklist step for every eval message and sample", () => {
    for (const text of texts) {
      const r = checkMessageRules(text);
      // The demo scam and the report to paste are shown inside quote marks and are exempt by the rule.
      for (const copy of [r.reply, r.next_step, r.santa ?? "", r.change ?? "", ...r.reasons, ...r.flags.map((f) => f.reason)]) expect([copy, hasCommaOrDash(copy)]).toEqual([copy, false]);
      for (const s of stopSteps(r)) for (const copy of [s.title, s.detail, s.how?.iphone ?? "", s.how?.android ?? "", s.when ?? ""]) expect([copy, hasCommaOrDash(copy)]).toEqual([copy, false]);
      if (r.verdict !== "NICE") for (const cmd of followUps) {
        const f = checkMessageRules(cmd, { last: r }).reply;
        expect([cmd, f, hasCommaOrDash(f)]).toEqual([cmd, f, false]);
      }
    }
  });
  it("the welcome, DEMO, country and bank replies and the picture replies", () => {
    for (const copy of [checkMessageRules("START").reply, checkMessageRules("DEMO").reply, checkMessageRules("UK").reply, whichBankReply("AU"), bankReply(undefined), ...ALL_BANKS.map((b) => bankReply(b)), HOLDING, PICTURE_ONLY]) expect([copy, hasCommaOrDash(copy)]).toEqual([copy, false]);
  });
  it("the headlines on the verdict card", () => {
    const card = readFileSync("src/components/VerdictCard.tsx", "utf8");
    for (const m of card.matchAll(/headline: "([^"]+)"/g)) expect([m[1], hasCommaOrDash(m[1])]).toEqual([m[1], false]);
  });
});
