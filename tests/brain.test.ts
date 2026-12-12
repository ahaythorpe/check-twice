import { describe, expect, it } from "vitest";
import { checkMessageRules } from "../src/lib/brain";

const SCAMS = [
  "AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay",
  "Hi Mum, I dropped my phone, this is my new number. Can you help me pay a bill today?",
  "Your Linkt toll account is overdue. Avoid a $150 fine: linkt-payments.info",
  "Congrats! You've been selected for a remote job paying $450/day. Reply YES on WhatsApp",
  "Your Netflix payment failed. Update your card here: netf1ix-billing.com",
];

describe("rule layer", () => {
  it.each(SCAMS)("flags scam as NAUGHTY: %s", (text) => {
    const r = checkMessageRules(text);
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.reasons).toHaveLength(3);
    expect(r.reply.length).toBeLessThanOrEqual(320);
    expect(r.reply).not.toMatch(/\bsafe\b/i);
  });

  it("does not flag a normal message", () => {
    const r = checkMessageRules("Running 10 min late, see you at the cafe");
    expect(r.verdict).not.toBe("NAUGHTY");
    expect(r.reply).not.toMatch(/\bsafe\b/i);
  });

  it("does not flag the real AusPost website", () => {
    expect(checkMessageRules("Track it at auspost.com.au").verdict).toBe("NICE");
  });

  it("labels the AusPost scam and points to the real app", () => {
    const r = checkMessageRules(SCAMS[0]);
    expect(r.scam_type).toBe("parcel_fee");
    expect(r.reply).toContain("AusPost app");
  });

  it("answers follow-up keywords using the last check", () => {
    const last = checkMessageRules(SCAMS[0]);
    expect(checkMessageRules("REAL", { last }).reply).toContain("auspost.com.au");
    expect(checkMessageRules("warn", { last }).reply).toContain("Australia Post");
    expect(checkMessageRules("REPORT").reply).toContain("7226");
    expect(checkMessageRules("START").reply).toContain("check it twice");
  });
});
