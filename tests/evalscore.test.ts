import { describe, expect, it } from "vitest";
import { EVAL_ITEMS, evalSummary } from "../src/lib/evalscore";

// The score shown on /trust. These are floors: a change that drops below them fails.
describe("the 50-message eval", () => {
  const s = evalSummary();
  it("has 50 labelled messages with unique ids and no real contact details", () => {
    expect(s.total).toBe(50);
    expect(s.scams).toBe(31);
    expect(new Set(EVAL_ITEMS.map((m) => m.id)).size).toBe(50);
    expect(JSON.stringify(EVAL_ITEMS)).not.toMatch(/@[a-z]+\.(com|au)/i);
  });
  it("never calls a genuine message NAUGHTY", () => {
    expect(s.caught.fp).toBe(0);
  });
  it("warns about every scam in the set, and leaves every genuine message alone", () => {
    expect(s.flagged.fn).toBe(0);
    expect(s.flagged.fp).toBe(0);
  });
  it("stamps at least two thirds of the scams NAUGHTY outright", () => {
    expect(s.caught.recall).toBeGreaterThanOrEqual(0.66);
  });
});
