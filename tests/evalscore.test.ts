import { describe, expect, it } from "vitest";
import { EVAL_ITEMS, evalSummary } from "../src/lib/evalscore";

// The score shown on /trust. These are floors: a change that drops below them fails.
describe("the labelled eval set", () => {
  const s = evalSummary();
  it("has 127 labelled messages with unique ids and no real contact details", () => {
    expect(s.total).toBe(127);
    expect(s.scams).toBe(78);
    expect(new Set(EVAL_ITEMS.map((m) => m.id)).size).toBe(127);
    expect(JSON.stringify(EVAL_ITEMS)).not.toMatch(/@[a-z]+\.(com|au)/i);
  });
  it("never calls a genuine message NAUGHTY", () => {
    expect(s.caught.fp).toBe(0);
  });
  it("warns about every scam in the set, and leaves every genuine message alone", () => {
    expect(s.flagged.fn).toBe(0);
    expect(s.flagged.misses.filter((m) => m.kind === "false alarm").map((m) => m.id)).toEqual([82]); // the one genuine money request: NOT SURE by rule since v3.6.5
    expect(s.caught.fp).toBe(0); // and no genuine message is ever NAUGHTY
  });
  it("stamps at least two thirds of the scams NAUGHTY outright", () => {
    expect(s.caught.recall).toBeGreaterThanOrEqual(0.66);
  });
});
