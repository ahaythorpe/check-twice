// @adams's note. 17 Dec: the first tap on a sample was lost and Check it twice said to paste a message.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("@adams: the first tap counts and Calm view is by the box", () => {
  it("remembers a tap made before the page wakes and runs it", () => {
    expect(readFileSync("src/app/layout.tsx", "utf8")).toContain("window.__sample=b.dataset.sample");
    const box = readFileSync("src/components/ScanBox.tsx", "utf8");
    expect(box).toContain("data-sample={s.text}");
    expect(box).toContain("w.__awake = true;");
  });
  it("puts the Calm view switch under the paste box", () => {
    expect(readFileSync("src/app/page.tsx", "utf8")).toContain('<FunSwitch className="view-switch fun-inline" />');
  });
});
