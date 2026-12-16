import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { VERSIONS } from "../src/lib/learned";
import { COMMIT_TOTALS, versionCommits } from "../src/lib/version-commits";

// Bella. 16 Dec: "make clear all the commits and versions in my app".
const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

describe("v3.8.1 Every Commit: versions and commits are plain on the site", () => {
  it("every version on the site has a real commit count and a link that lists those commits", () => {
    for (const v of VERSIONS) {
      const c = versionCommits(v.tag);
      expect(c, v.tag).toBeDefined();
      expect(c!.commits, v.tag).toBeGreaterThan(0);
      expect(c!.href).toMatch(/github\.com\/ahaythorpe\/check-twice\/(compare\/v[\d.]+\.\.\.v[\d.]+|commits\/v1\.0\.0)$/);
    }
  });

  it("the totals add up and are counted up to the newest version", () => {
    expect(COMMIT_TOTALS.upTo).toBe(VERSIONS[0].tag);
    const data = JSON.parse(read("src/lib/version-commits.json")) as { commits: number; versions: Record<string, { commits: number }> };
    expect(Object.values(data.versions).reduce((n, v) => n + v.commits, 0)).toBe(data.commits);
    expect(COMMIT_TOTALS.pullRequests).toBeGreaterThan(100);
  });

  it("both version pages show the commits. and the counts come from git not from typing", () => {
    for (const page of ["src/app/progress/page.tsx", "src/app/learned/page.tsx"]) expect(read(page)).toMatch(/<VersionLinks tag=\{v\.tag\} \/>/);
    expect(read("src/app/progress/page.tsx")).toMatch(/COMMIT_TOTALS\.commits/);
    expect(read("scripts/version-commits.mjs")).toMatch(/rev-list/);
  });
});
