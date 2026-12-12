import { describe, expect, it } from "vitest";
import redFlags from "../data/red-flags.json";
import { FILLERS, checkMessageRules, hasLink, ruleFor } from "../src/lib/brain";

// Detective Elf (docs/PRD.md, "Detection rules: official red flags"): every
// warning sign quotes the person's own message and names the official source.
const HI_MUM = "Hi Mum, I dropped my phone, this is my new number. Can you help me pay a bill today?";
const PARCEL = "AusPost: your parcel is on hold. Pay the $2.99 redelivery fee within 24h: auspost-redeliver.co/pay";

describe("the official rule set", () => {
  it("has R1 to R10, each with a source and an https link", () => {
    expect(redFlags.rules.map((r) => r.id)).toEqual(["R1", "R2", "R3", "R4", "R5", "R6", "R7", "R8", "R9", "R10"]);
    for (const r of redFlags.rules) {
      expect(r.source).toMatch(/^(Scamwatch|ACMA|myGov|Services Australia|Australia Post)$/);
      expect(r.url).toMatch(/^https:\/\/[a-z.]+\.(gov\.au|com\.au)\//);
    }
  });
});

describe("Detective Elf", () => {
  it("Hi Mum: three warning signs, all really in the message, none about brands or links", () => {
    const r = checkMessageRules(HI_MUM, { noLinks: true });
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.flags.map((f) => f.quote)).toEqual(["new number", "help me pay a bill", "today"]);
    for (const f of r.flags) expect(HI_MUM).toContain(f.quote);
    expect(r.flags.map((f) => f.source)).toEqual(["ACMA", "ACMA", "Scamwatch"]);
    expect(r.reply).not.toMatch(/brand|link/i);
    expect(r.reply).toContain("Do this now: Call them on their old number. Don't pay until you hear their voice.");
  });

  it("parcel fee: quotes the fee and the deadline, names the sources, spots the lookalike link", () => {
    const r = checkMessageRules(PARCEL);
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.flags[0]).toMatchObject({ quote: "auspost-redeliver.co", rule: "R1", source: "Scamwatch" });
    expect(r.flags.find((f) => f.quote === "$2.99")).toMatchObject({ rule: "R10", source: "Australia Post" });
    expect(r.flags.find((f) => f.quote === "within 24h")).toMatchObject({ rule: "R2", source: "Scamwatch" });
    expect(r.reply).toContain('"$2.99": asks for a small fee (Australia Post)');
    expect(r.reply).toContain('"within 24h": pushes you to act fast (Scamwatch)');
  });

  it("the real Australia Post site is not called a lookalike", () => {
    const r = checkMessageRules("Your parcel is on its way. Track it at auspost.com.au/track");
    expect(r.flags.some((f) => f.rule === "R1")).toBe(false);
  });

  it("never lists general advice as a warning sign, and never quotes a link in the reply", () => {
    const r = checkMessageRules("Your Netflix payment failed. Update your card here: netf1ix-billing.com", { noLinks: true });
    for (const filler of FILLERS) expect(r.reply).not.toContain(filler);
    expect(r.reply).not.toMatch(/3\) /); // only two real signs in this one, so only two are listed
    expect(hasLink(r.reply)).toBe(false);
  });

  it("guaranteed crypto returns are NAUGHTY (too good to be true)", () => {
    const r = checkMessageRules("Our members are making guaranteed returns of 30% a week with Bitcoin. Send $500 in crypto to join.");
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.flags.map((f) => f.rule)).toEqual(expect.arrayContaining(["R5", "R9"]));
  });

  it("a reason that is not an official warning sign shows no source", () => {
    expect(ruleFor("It contains instructions aimed at scam checkers, which real messages never do.")).toBeUndefined();
  });
});
