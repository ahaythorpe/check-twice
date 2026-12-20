// Bella. 18 Dec: say how many people tested it. internal and outside.
import { describe, expect, it } from "vitest";
import { testerCounts } from "@/components/TesterBrag";

describe("the tester count", () => {
  it("adds internal and outside testers and counts those who came back", () => {
    const c = testerCounts();
    expect(c.total).toBe(c.internal + c.outside);
    expect(c.outside).toBe(4);
    expect(c.internal).toBeGreaterThanOrEqual(26);
    expect(c.repeat).toBe(4);
  });

  // Bella. 20 Dec: show who came back split internal and outside, never one lump number.
  it("splits who came back into internal and outside testers", () => {
    const c = testerCounts();
    expect(c.repeatInternal).toBe(2);
    expect(c.repeatOutside).toBe(2);
    expect(c.repeatInternal + c.repeatOutside).toBe(c.repeat);
  });
});
