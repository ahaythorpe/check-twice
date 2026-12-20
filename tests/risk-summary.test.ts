// A tester, 20 Dec: a one sentence risk level above the result for older relatives.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "@/lib/brain";
import { riskSummary } from "@/lib/risk-summary";

describe("the risk level line", () => {
  it("says HIGH RISK and the number of signs for a scam", () => {
    const r = riskSummary(checkMessageRules("AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay", { country: "AU" }));
    expect(r.level).toBe("HIGH RISK");
    expect(r.line).toMatch(/\d+ warning signs? found\./);
    expect(r.tone).toBe("high");
  });
  it("leads with a big badge: Likely scam. Not sure. Looks nice", () => {
    expect(riskSummary({ verdict: "NAUGHTY" } as never).badge).toBe("LIKELY SCAM");
    expect(riskSummary({ verdict: "NOT_SURE" } as never).badge).toBe("NOT SURE");
    expect(riskSummary({ verdict: "NICE" } as never).badge).toBe("LOOKS NICE");
    expect(readFileSync("src/components/VerdictCard.tsx", "utf8")).toContain("data-badge");
  });
  it("says MEDIUM for not sure and LOW for nice", () => {
    expect(riskSummary({ verdict: "NOT_SURE" } as never).level).toBe("MEDIUM RISK");
    expect(riskSummary({ verdict: "NICE" } as never)).toMatchObject({ level: "LOW RISK", line: "No warning signs found." });
  });
  it("sits first on the card, above the stop line", () => {
    const c = readFileSync("src/components/VerdictCard.tsx", "utf8");
    expect(c.indexOf("data-risk-summary")).toBeLessThan(c.indexOf("data-stop-line"));
  });
});
