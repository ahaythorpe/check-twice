import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMessageRules, hasLink, verdictFromScore } from "@/lib/brain";
import { CHECKLIST_HOME, familyChecklist } from "@/lib/checklist";
import { SAMPLE_SCAMS, SAMPLE_SCAMS_UK, SAMPLE_SCAMS_US, SAMPLE_SCAMS_WORLD } from "@/lib/samples";

// A tester on Merry Shipmas. 16 Dec: "move the safest action above the flag list".
// "a copyable checklist they can send to a family member". "which signals affected the score most".
const GIFT = "AusPost: your parcel is held. Pay the $1.99 fee with a gift card within 24 hours: bit.ly/x1";
const sets = [["AU", SAMPLE_SCAMS], ["US", SAMPLE_SCAMS_US], ["UK", SAMPLE_SCAMS_UK], ["OTHER", SAMPLE_SCAMS_WORLD]] as const;
const all = sets.flatMap(([country, samples]) => samples.map((s) => checkMessageRules(s.text, { country })));

describe("v3.12.0 Action First", () => {
  it("puts the safest action above the flagged message and the reasons", () => {
    const card = readFileSync("src/components/VerdictCard.tsx", "utf8");
    expect(card.indexOf("<DoNow")).toBeGreaterThan(0);
    expect(card.indexOf("<DoNow")).toBeLessThan(card.indexOf("<blockquote"));
    expect(card.indexOf("<DoNow")).toBeLessThan(card.indexOf('data-guide="why"'));
  });

  it("gives the real points. biggest first. and they add up to the verdict", () => {
    for (const r of all) {
      const points = r.score!.signals.map((s) => s.points);
      expect(points).toEqual([...points].sort((a, b) => b - a));
      expect(points.reduce((a, b) => a + b, 0)).toBe(r.score!.total);
      expect(verdictFromScore(r.score!.total)).toBe(r.verdict);
    }
  });

  it("lists every sign. not only the three on the card", () => {
    const r = checkMessageRules(GIFT, { country: "AU" });
    expect(r.flags).toHaveLength(3);
    expect(r.score!.signals.length).toBeGreaterThan(3);
    expect(r.score!.signals.map((s) => s.label).join()).toMatch(/payment you can't get back/);
    expect(r.risk).toContain(`${r.score!.signals.length} warning signs`);
  });

  it("shows no points on a NICE", () => {
    const r = checkMessageRules("See you at 6 for dinner", { country: "AU" });
    expect(r.verdict).toBe("NICE");
    expect(r.score).toBeUndefined();
    expect(familyChecklist(r)).toBe("");
  });

  it("writes a checklist with the action first and no link from the scam", () => {
    const text = familyChecklist(checkMessageRules(GIFT, { country: "AU" }));
    expect(text.indexOf("Do this now:")).toBeLessThan(text.indexOf("What gave it away:"));
    expect(text).toContain("[ ] Block the sender");
    expect(text).toContain(CHECKLIST_HOME);
    expect(text).not.toContain("bit.ly");
    for (const r of all) {
      const t = familyChecklist(r);
      expect(t).not.toMatch(/—|\bsafe\b/);
      expect(hasLink(t.split("What gave it away:")[1].split("A second opinion")[0])).toBe(false);
    }
    for (const [, samples] of sets) for (const s of samples) for (const host of s.text.match(/[a-z0-9-]+\.(help|info|com|co|uk)\/?\w*/g) ?? []) expect(all.map((r) => familyChecklist(r)).join()).not.toContain(host);
  });
});

// A tester on 16 Dec wanted "a one-line what to do next (block/report) above the fold on mobile".
describe("v3.14.1 Block and Report", () => {
  it("puts block and report side by side in one row and opens the block steps", () => {
    const box = readFileSync("src/components/DoNow.tsx", "utf8");
    const row = readFileSync("src/components/ReportNow.tsx", "utf8");
    expect(box).toMatch(/<ReportNow result=\{result\} onBlock=\{showBlock\} \/>/);
    expect(box).toContain('getElementById("stop-row-block")');
    expect(row).toMatch(/What to do next[\s\S]*data-next-line className="mt-1 grid grid-cols-2[\s\S]*Block sender[\s\S]*Report it/);
    expect(readFileSync("src/components/StopIt.tsx", "utf8")).toContain("id={`stop-row-${s.key}`}");
  });
});
