import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";

// The phone demo on /progress: the page must point at files that are really there.
describe("/progress demo video", () => {
  const page = readFileSync("src/app/progress/page.tsx", "utf8");

  it.each(["demo.mp4", "demo-poster.jpg"])("%s is linked on the page and exists", (file) => {
    expect(page).toContain(`/progress/${file}`);
    expect(existsSync(`public/progress/${file}`)).toBe(true);
  });

  it("stays small enough to load on a phone", () => {
    expect(statSync("public/progress/demo.mp4").size).toBeLessThan(8 * 1024 * 1024);
  });
});
