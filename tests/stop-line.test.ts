// A tester (18 Dec): a big "Do not pay / do not tap" line at the top would help panicked users.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "@/lib/brain";
import { stopLine } from "@/lib/stop-line";

describe("the stop line", () => {
  it("says do not tap and do not pay for a parcel fee scam", () => {
    const r = checkMessageRules("AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay");
    expect(r.verdict).toBe("NAUGHTY");
    expect(stopLine(r)).toEqual({ line: "DO NOT TAP. DO NOT PAY.", tone: "stop" });
  });
  it("fits the scam: money, codes, logins", () => {
    expect(stopLine({ verdict: "NAUGHTY", scam_type: "family_impersonation" })?.line).toBe("DO NOT SEND MONEY.");
    expect(stopLine({ verdict: "NAUGHTY", scam_type: "code_theft" })?.line).toBe("DO NOT SHARE ANY CODE.");
    expect(stopLine({ verdict: "NAUGHTY", scam_type: "account_phishing" })?.line).toBe("DO NOT TAP. DO NOT LOG IN.");
  });
  it("is calmer for a NOT SURE and gone for a real message", () => {
    expect(stopLine({ verdict: "NOT_SURE", scam_type: "none" })).toEqual({ line: "STOP. CHECK ANOTHER WAY FIRST.", tone: "pause" });
    expect(stopLine({ verdict: "NICE", scam_type: "none" })).toBeNull();
    expect(stopLine(checkMessageRules("Running 10 min late, see you at the cafe. Want me to grab you a coffee?"))).toBeNull();
  });
  it("is the first thing in the card and wraps instead of clipping", () => {
    const card = readFileSync("src/components/VerdictCard.tsx", "utf8");
    expect(card.indexOf("data-stop-line")).toBeLessThan(card.indexOf("The Naughty or Nice List"));
    const css = readFileSync("src/app/globals.css", "utf8");
    expect(css).toMatch(/\.stop-line \{[^}]*text-wrap: balance[^}]*overflow-wrap: anywhere/);
  });
});
