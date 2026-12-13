import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { FEEDBACK, VERSIONS, day } from "@/lib/learned";

// /learned is proof for judges, so the data has to match what really shipped.
describe("/learned data", () => {
  const changelog = readFileSync("CHANGELOG.md", "utf8");

  it("lists at least one version, newest first", () => {
    expect(VERSIONS.length).toBeGreaterThan(0);
    const dates = VERSIONS.map((v) => v.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it.each(VERSIONS)("$tag is in the CHANGELOG with the same name", (v) => {
    expect(v.tag).toMatch(/^v\d+\.\d+\.\d+$/);
    expect(changelog).toContain(`## ${v.tag} "${v.name}"`);
  });

  it.each(VERSIONS)("$tag says what shipped and what drove it", (v) => {
    expect(v.shipped.length).toBeGreaterThanOrEqual(3);
    expect(v.drivenBy.trim().length).toBeGreaterThan(10);
  });

  it("every /progress screenshot is a real file in public/progress", () => {
    const shots = VERSIONS.flatMap((v) => (v.shots ?? []).flatMap((s) => [s.before, s.after].filter(Boolean).map((f) => `public/progress/${v.tag}/${f}`)));
    expect(shots.length).toBeGreaterThan(0);
    for (const file of shots) expect(existsSync(file), file).toBe(true);
  });

  it("every feedback row has a name, real words, a change and a PR", () => {
    for (const f of FEEDBACK) {
      expect(f.who.trim()).not.toBe("");
      expect(f.words.trim().length).toBeGreaterThan(5);
      expect(f.change.trim().length).toBeGreaterThan(5);
      expect(f.pr).toBeGreaterThan(0);
    }
  });

  it("never says 'safe' and never shows a phone number or email", () => {
    // Only the words people read: ISO dates look like phone numbers to the pattern.
    const all = [
      ...VERSIONS.flatMap((v) => [v.name, v.drivenBy, ...v.shipped]),
      ...FEEDBACK.flatMap((f) => [f.who, f.words, f.change]),
    ].join("\n");
    expect(all).not.toMatch(/\bsafe(ly)?\b/i);
    expect(all).not.toMatch(/\+?\d[\d\s-]{7,}\d/);
    expect(all).not.toMatch(/[\w.+-]+@[\w-]+\.\w+/);
  });

  it("formats days the Australian way", () => {
    expect(day("2026-12-13")).toBe("Sun 13 Dec");
  });
});
