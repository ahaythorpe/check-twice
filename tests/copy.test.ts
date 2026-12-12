import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The PRD rule: never tell anyone a message is "safe". NICE means "No red flags found".
const dirs = ["src/components", "src/app"];
const files = dirs.flatMap((d) =>
  readdirSync(d, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && /\.tsx?$/.test(f.name))
    .map((f) => join(f.parentPath, f.name)),
);

describe("UI copy", () => {
  it.each(files)("never says 'safe' in %s", (file) => {
    const text = readFileSync(file, "utf8").replace(/\/\/.*$/gm, "");
    expect(text).not.toMatch(/\bsafe(ly)?\b/i);
  });

  it("NICE says No red flags found", () => {
    expect(readFileSync("src/components/VerdictCard.tsx", "utf8")).toContain("No red flags found");
  });
});
