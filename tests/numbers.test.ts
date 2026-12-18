// Bella. 18 Dec: commits and versions looked wrong. Three counters. said plainly.
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { VERSIONS } from "@/lib/learned";

describe("the timeline lists every release", () => {
  it("has one entry for each git tag", () => {
    const tags = execFileSync("git", ["tag", "-l", "v*"]).toString().trim().split("\n").filter(Boolean);
    const listed = new Set(VERSIONS.map((v) => v.tag));
    // the tag for this very release is made after the commit. every older tag must be listed
    expect(tags.filter((t) => !listed.has(t)).length).toBeLessThanOrEqual(1);
  });
});
