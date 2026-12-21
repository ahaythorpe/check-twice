// Bella. 21 Dec: "this should have all the feedback". The cards had stopped at 18 Dec.
import { describe, expect, it } from "vitest";
import { FEEDBACK } from "@/lib/learned";
import { saidChanged } from "@/lib/said-changed";
import { NOTES } from "@/lib/story";

describe("You said, we changed", () => {
  const cards = saidChanged();
  it("has a card for every tester note with words", () => {
    for (const n of NOTES.filter((x) => x.part !== "own" && x.words && !x.dupe)) expect([n.who, n.date, cards.some((c) => (c.who === n.who && c.date === n.date) || (n.pr !== undefined && c.pr === n.pr))]).toEqual([n.who, n.date, true]);
  });
  it("keeps every card there was before, newest first, and each links to its fix", () => {
    for (const f of FEEDBACK) expect(cards.some((c) => c.words === f.words)).toBe(true);
    expect(cards.map((c) => c.date)).toEqual(cards.map((c) => c.date).sort().reverse());
    for (const c of cards) expect(Boolean(c.pr ?? c.tag)).toBe(true);
  });
});
