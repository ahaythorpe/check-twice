import { describe, expect, it } from "vitest";
import { checkMessageRules } from "../src/lib/brain";
import { highlight } from "../src/lib/highlight";
import { SAMPLE_SCAMS } from "../src/lib/samples";
import { SCAM_SQUAD, villainFor } from "../src/lib/villains";

const PARCEL = "AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay";

describe("red flags point at the exact words", () => {
  it("numbers three reasons and quotes the message", () => {
    const r = checkMessageRules(PARCEL);
    expect(r.flags.map((f) => f.n)).toEqual([1, 2, 3]);
    expect(r.flags.map((f) => f.reason)).toEqual(r.reasons);
    expect(r.flags.map((f) => f.quote)).toEqual(["auspost-redeliver.help", "$1.99", "within 24h"]);
  });

  it.each(SAMPLE_SCAMS)("every quote for the $label sample is really in the message", (s) => {
    const r = checkMessageRules(s.text);
    const quotes = r.flags.filter((f) => f.quote);
    expect(quotes.length).toBeGreaterThan(0);
    for (const f of quotes) expect(s.text.toLowerCase()).toContain(f.quote!.toLowerCase());
  });

  it("a NICE message has reasons but nothing to highlight", () => {
    const r = checkMessageRules("Running 10 min late, see you soon");
    expect(r.verdict).toBe("NICE");
    expect(r.flags).toHaveLength(3);
    expect(r.flags.some((f) => f.quote)).toBe(false);
  });
});

describe("highlight", () => {
  it("splits the message around the flagged words and loses nothing", () => {
    const r = checkMessageRules(PARCEL);
    const pieces = highlight(PARCEL, r.flags);
    expect(pieces.map((p) => p.text).join("")).toBe(PARCEL);
    expect(pieces.filter((p) => p.n).map((p) => [p.n, p.text])).toEqual([
      [2, "$1.99"],
      [3, "within 24h"],
      [1, "auspost-redeliver.help"],
    ]);
  });

  it("ignores quotes that are not in the message and overlapping ones", () => {
    const pieces = highlight("pay the fee now", [
      { n: 1, reason: "a", quote: "the fee" },
      { n: 2, reason: "b", quote: "fee now" },
      { n: 3, reason: "c", quote: "not here" },
    ]);
    expect(pieces).toEqual([{ text: "pay " }, { text: "the fee", n: 1 }, { text: " now" }]);
  });
});

describe("Scam Squad", () => {
  it("a fake parcel fee is a classic Bin Chicken trick", () => {
    expect(checkMessageRules(PARCEL).villain).toMatchObject({ name: "Bin Chicken", trick: "Classic Bin Chicken trick", excuse: "My fake parcel text is so good it fooled me twice." });
    expect(villainFor("toll_fine")?.name).toBe("Bin Chicken");
  });

  it("only NAUGHTY verdicts name a villain", () => {
    expect(checkMessageRules("Running 10 min late, see you soon").villain).toBeUndefined();
  });

  it("villains who have not joined yet are never named", () => {
    for (const v of SCAM_SQUAD.filter((m) => !m.live)) for (const t of v.types) expect(villainFor(t)).toBeUndefined();
  });

  it("no scam type belongs to two villains", () => {
    const types = SCAM_SQUAD.flatMap((v) => v.types);
    expect(new Set(types).size).toBe(types.length);
  });
});
