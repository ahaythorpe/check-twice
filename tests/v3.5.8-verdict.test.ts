import { describe, expect, it } from "vitest";
import { checkMessageRules, riskLine } from "../src/lib/brain";
import { hasCommaOrDash } from "../src/lib/plain-words";
import { samplesFor } from "../src/lib/samples";

// A tester. 15 Dec: "it said NOT SURE for a message with several classic red flags, so I was unsure how much to trust it."
describe("v3.5.8 straight verdict", () => {
  it.each(["AU", "US", "UK", "OTHER"] as const)("%s: every sample chip is stamped NAUGHTY", (c) => {
    for (const s of samplesFor(c)) for (const ctx of [{}, { country: c }, { hint: c }]) expect([c, s.label, checkMessageRules(s.text, ctx).verdict]).toEqual([c, s.label, "NAUGHTY"]);
  });
  it("a fee with no currency sign and pay now to avoid return are both warning signs", () => {
    const r = checkMessageRules("Your parcel is on hold due to an unpaid 1.99 delivery fee. Pay now to avoid return: parcel-hold-pay.com");
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.reasons.join(" ")).toMatch(/asks for a small/);
    expect(r.reasons.join(" ")).toMatch(/act fast/);
  });
  it("a time or a genuine message is not mistaken for a fee", () => {
    expect(checkMessageRules("Your delivery is booked for 2.30 pm tomorrow. No action needed.").verdict).toBe("NICE");
    expect(checkMessageRules("Running 10 min late, see you at the cafe.").verdict).toBe("NICE");
  });
  it("every verdict says how sure the Elf is. in Plain Words", () => {
    const naughty = checkMessageRules("AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay");
    expect(naughty.risk).toBe("High risk: 4 warning signs found. The top 3 are listed. Treat it as a scam.");
    const unsure = checkMessageRules("Hi the boss is arranging a meeting. Are you free?");
    expect(unsure.verdict).toBe("NOT_SURE");
    expect(unsure.risk).toBe("Medium risk: 1 warning sign found. Not enough to be sure. Treat it as a scam until you have checked.");
    expect(unsure.reply).toContain(unsure.risk!);
    expect(checkMessageRules("See you at 7").risk).toBe("Low risk: no warning signs found. That is not a guarantee.");
    for (const v of ["NAUGHTY", "NOT_SURE", "NICE"] as const) for (const flags of [[], [{ reason: "x" }]]) expect(hasCommaOrDash(riskLine(v, flags))).toBe(false);
  });
});
