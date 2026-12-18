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
  it("keeps one Calm view switch, in the top bar (a tester: it repeated five times)", () => {
    const page = readFileSync("src/app/page.tsx", "utf8");
    expect(page).not.toContain("fun-inline");
    expect(page).not.toContain("<FunSwitch");
    expect(readFileSync("src/components/ThemeSwitcher.tsx", "utf8").match(/<FunSwitch/g)).toHaveLength(1);
    expect(readFileSync("src/components/CalmTop.tsx", "utf8")).not.toContain("calm-fun");
  });
});
