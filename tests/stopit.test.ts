import { describe, expect, it } from "vitest";
import { checkMessageRules } from "../src/lib/brain";
import { familyWarning, reportSummary, stopSteps } from "../src/lib/stopit";

const parcel = checkMessageRules("AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay");

describe("Stop it checklist", () => {
  it("has the six steps in the PRD order", () => {
    expect(stopSteps(parcel).map((s) => s.key)).toEqual(["dont", "block", "report", "real", "paid", "warn"]);
  });

  it("shows nothing after a NICE verdict", () => {
    expect(stopSteps(checkMessageRules("Running 10 min late, see you soon"))).toEqual([]);
  });

  it("still shows for NOT SURE", () => {
    expect(stopSteps({ verdict: "NOT_SURE", scam_type: "suspicious_link" })).toHaveLength(6);
  });

  it("block has a how-to for iPhone and Android", () => {
    const block = stopSteps(parcel).find((s) => s.key === "block")!;
    expect(block.how?.iphone).toMatch(/Block Caller/);
    expect(block.how?.android).toMatch(/Block/);
  });

  it("report links go straight to the Scamwatch form and the ReportCyber report page, with a summary to paste", () => {
    const report = stopSteps(parcel).find((s) => s.key === "report")!;
    expect(report.links?.map((l) => l.href)).toEqual(["https://portal.scamwatch.gov.au/report-a-scam/", "https://www.cyber.gov.au/report-and-recover/report"]);
    expect(report.copy?.text).toBe("I received a fake parcel fee text pretending to be Australia Post. I did not click the link or pay.");
  });

  it("the real-number step names the brand's official app, never anything from the message", () => {
    const real = stopSteps(parcel).find((s) => s.key === "real")!;
    expect(real.title).toBe("Check with the real Australia Post");
    expect(real.detail).toContain("the AusPost app or auspost.com.au");
    expect(real.detail).not.toContain("auspost-redeliver");
  });

  it("with no known brand it still says how to check", () => {
    const real = stopSteps({ verdict: "NAUGHTY", scam_type: "job_scam" }).find((s) => s.key === "real")!;
    expect(real.title).toBe("Call the real company");
  });

  it("already paid: bank first, then IDCARE", () => {
    const paid = stopSteps(parcel).find((s) => s.key === "paid")!;
    expect(paid.detail).toMatch(/^Call your bank now/);
    expect(paid.detail).toContain("1800 595 160");
  });

  it("the family warning is the PRD line, word for word", () => {
    expect(familyWarning(parcel)).toBe("📌 Family heads-up from the Elf: a fake parcel fee text is going around. Don't tap the link. Forward it to Check Twice instead.");
    expect(reportSummary({ scam_type: "toll_fine" })).toBe("I received a fake toll fine text. I did not click the link or pay.");
  });

  it("no step ever says 'safe'", () => {
    expect(JSON.stringify(stopSteps(parcel))).not.toMatch(/\bsafe(ly)?\b/i);
  });
});
