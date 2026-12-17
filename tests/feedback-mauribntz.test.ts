// @mauribntz's note. 17 Dec: a down arrow on Home. a softer green Calm view. tabs the same size everywhere.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("@mauribntz: three tweaks", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  it("puts a jump to the next section arrow on Home", () => {
    expect(readFileSync("src/app/page.tsx", "utf8")).toContain("<NextSection />");
  });
  it("gives Calm view a softer green", () => {
    expect(css).toContain(':root:not([data-fun="1"]) .on-snow { background: #d3e2d6; }');
  });
  it("caps the tab bar at one width so the tabs match on every page", () => {
    expect(css).toContain(".candy-bar { width: 100%; max-width: 36rem; margin-inline: auto; }");
  });
});
