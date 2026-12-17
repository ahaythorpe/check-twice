// @li-ning's note. 17 Dec: the count did not match the list. and a NICE message had a red flag marked.
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "@/lib/brain";

describe("@li-ning: the count and the marks agree with the verdict", () => {
  it("says the top 3 are listed when it counted more than three", () => {
    const r = checkMessageRules("Hi Mum, I dropped my phone, this is my new number. Can you help me pay a bill today?");
    expect(r.score!.signals.length).toBe(4);
    expect(r.flags.length).toBe(3);
    expect(r.risk).toContain("4 warning signs found. The top 3 are listed.");
  });
  it("marks no words and names no warning sign in a NICE message", () => {
    const r = checkMessageRules("Hey mum, picking up milk on my way home around 6pm, need anything else?");
    expect(r.verdict).toBe("NICE");
    expect(r.flags.filter((f) => f.quote || f.rule)).toEqual([]);
    expect(r.reasons.join(" ")).not.toMatch(/New number/);
  });
});
