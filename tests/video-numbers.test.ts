// Bella. 20 Dec: the video once said 5 repeat testers while the website said 4, because the video
// script counted a note that was sent twice. The two are read from the same notes, so they must
// always agree. This test fails if scripts/video-numbers.mjs and the website ever drift apart again.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { repeatUsers } from "@/components/CameBack";
import { testerCounts } from "@/components/TesterBrag";

// Written by scripts/video-numbers.mjs, which npm run video:refresh runs before every build.
const numbers = JSON.parse(readFileSync(new URL("../video/edit/numbers.json", import.meta.url), "utf8"));

describe("the video numbers", () => {
  it("agree with the website on who came back", () => {
    const c = testerCounts();
    expect(numbers.cameBack).toBe(c.repeat);
    expect(numbers.cameBackInternal).toBe(c.repeatInternal);
    expect(numbers.cameBackOutside).toBe(c.repeatOutside);
  });

  it("do not count a note sent twice as coming back", () => {
    expect(numbers.cameBack).toBe(repeatUsers().length);
    expect(numbers.cameBack).toBe(4);
  });

  it("agree with the website on outside testers", () => {
    expect(numbers.outsideTesters).toBe(testerCounts().outside);
  });
});
