// A tester, 19 Dec: the verdict card sits below the phone, so place it beside the phone or higher up.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("the answer beside the phone on wide screens", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  it("puts the phone and the answer in two columns from 1024 px", () => {
    expect(css).toMatch(/@media \(min-width: 1024px\) \{\s*#scan-top \{\s*display: grid;/);
    expect(css).toContain("#scan-top > :first-child { position: sticky;");
  });
  it("keeps the answer first in its column and on a phone below the phone", () => {
    const home = readFileSync("src/components/HomeCheck.tsx", "utf8");
    expect(home.indexOf("data-verdict-at")).toBeLessThan(home.indexOf("data-sample"));
  });
});
