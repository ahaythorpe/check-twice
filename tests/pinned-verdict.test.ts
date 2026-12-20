// A tester, 20 Dec: the card is long, pin a one line verdict at the top for older users who won't scroll.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pinnedText } from "@/components/PinnedVerdict";

describe("the pinned one line verdict", () => {
  it("says the verdict and the one thing to do in a few words", () => {
    expect(pinnedText({ verdict: "NAUGHTY", scam_type: "parcel_delivery" } as never)).toMatchObject({ word: "NAUGHTY", line: "DO NOT TAP. DO NOT PAY.", tone: "stop" });
    expect(pinnedText({ verdict: "NAUGHTY", scam_type: "account_phishing" } as never).line).toBe("DO NOT TAP. DO NOT LOG IN.");
    expect(pinnedText({ verdict: "NOT_SURE", scam_type: "none" } as never)).toMatchObject({ word: "NOT SURE", tone: "pause" });
    expect(pinnedText({ verdict: "NICE", scam_type: "none" } as never).tone).toBe("nice");
  });
  it("is one solid line that only shows after the headline has scrolled away", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    expect(css).toContain(".pinned-verdict { position: fixed;");
    expect(css).toContain("white-space: nowrap");
    const c = readFileSync("src/components/PinnedVerdict.tsx", "utf8");
    expect(c).toContain("hr.bottom < 40 && cr.bottom > 160");
    expect(c).toContain('aria-hidden="true"');
  });
  it("is inside every verdict card", () => {
    expect(readFileSync("src/components/VerdictCard.tsx", "utf8")).toContain("<PinnedVerdict");
  });
});
