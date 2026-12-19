// A tester, 19 Dec: a short what-to-do-now checklist after each verdict.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "@/lib/brain";
import { nowChecklist } from "@/lib/now-checklist";

describe("the what to do now checklist", () => {
  const parcel = checkMessageRules("AusPost: your parcel is held. Pay a $1.99 fee now at auspost-redeliver.help within 24h or it is returned.");
  it("says don't tap, check with the real company, report, and call the bank", () => {
    const steps = nowChecklist(parcel);
    expect(steps.map((s) => s.key)).toEqual(["dont", "real", "report", "paid"]);
    expect(steps[0].title).toMatch(/Don't tap/);
    expect(steps[1].title).toMatch(/Australia Post/);
    expect(steps[1].detail).toMatch(/app/i);
  });
  it("has no commas or dashes and no links", () => {
    for (const s of nowChecklist(parcel)) expect(`${s.title} ${s.detail}`).not.toMatch(/https?:|www\.|—/);
  });
  it("is empty for a nice message and has no bank step for not sure", () => {
    expect(nowChecklist({ verdict: "NICE" })).toEqual([]);
    expect(nowChecklist({ verdict: "NOT_SURE" }).map((s) => s.key)).toEqual(["dont", "real", "report"]);
  });
  it("sits right under the next step, before the report buttons", () => {
    const d = readFileSync("src/components/DoNow.tsx", "utf8");
    expect(d.indexOf("<NowChecklist")).toBeGreaterThan(d.indexOf("result.next_step"));
    expect(d.indexOf("<NowChecklist")).toBeLessThan(d.indexOf("<ReportNow"));
  });
});
