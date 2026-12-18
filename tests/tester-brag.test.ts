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
});
