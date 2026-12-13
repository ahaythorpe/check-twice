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
    expect(r.reply.length).toBeLessThanOrEqual(480);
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
    expect(r.reply).toContain("Classic Bin Chicken: fake parcel fee");
    expect(r.next_step).toContain("AusPost app");
  });

  it("answers follow-up keywords using the last check", () => {
    const last = checkMessageRules(SCAMS[0]);
    expect(checkMessageRules("REAL", { last }).reply).toContain("auspost.com.au");
    expect(checkMessageRules("warn", { last }).reply).toContain("Family heads-up from the Elf: a fake parcel fee text");
    expect(checkMessageRules("REPORT").reply).toContain("scamwatch.gov.au");
    expect(checkMessageRules("START").reply).toContain("check it twice");
  });
});

import { checkMessage } from "../src/lib/brain";
import { redact } from "../src/lib/redact";

describe("checkMessage without a key", () => {
  it("falls back to the rule layer", async () => {
    delete process.env.OPENAI_API_KEY;
    const r = await checkMessage("Your Netflix payment failed. Update your card here: netf1ix-billing.com");
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.source).toBe("rules");
  });
});

describe("redact", () => {
  it("removes phone numbers and emails but keeps prices", () => {
    expect(redact("Call 0412 345 678 or +61 2 9876 5432, email jo@example.com, pay $1.99")).toBe(
      "Call [phone] or [phone], email [email], pay $1.99",
    );
  });
});

describe("scam types", () => {
  it("names the specific scam, not just the link", () => {
    const types = SCAMS.map((t) => checkMessageRules(t).scam_type);
    expect(types).toEqual(["parcel_fee", "family_impersonation", "toll_fine", "job_scam", "account_phishing"]);
  });
});

describe("government impersonation and short links", () => {
  it.each([
    "ATO: you have a tax refund pending, verify at ato-refunds.net",
    "myGov: your refund of $412.50 is ready. Claim it at mygov-claims.com",
    "Australian Taxation Office: you owe a tax debt. Pay now to avoid a penalty: taxpay-au.com",
    "Centrelink: you have been overpaid. Repay today at centrelink-repay.info",
  ])("fake gov refund or debt with a non-gov link is NAUGHTY: %s", (text) => {
    const r = checkMessageRules(text);
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.scam_type).toBe("gov_impersonation");
  });

  it("a real gov.au link about tax is not flagged NAUGHTY", () => {
    expect(checkMessageRules("Lodge your tax return at my.gov.au before 31 October").verdict).not.toBe("NAUGHTY");
  });

  it("a short link alone is NOT SURE", () => {
    expect(checkMessageRules("Check this out bit.ly/abc").verdict).toBe("NOT_SURE");
    expect(checkMessageRules("see tinyurl.com/xyz").verdict).toBe("NOT_SURE");
  });

  it.each([
    "Your parcel is waiting. Pay the $2.95 fee: bit.ly/3xYz",
    "URGENT: your account will be suspended today. Verify now: cutt.ly/abc",
    "Netflix: update your details t.co/abc123",
    "CommBank alert: unusual sign-in, confirm here rebrand.ly/cba",
  ])("a short link plus money, urgency or a brand is NAUGHTY: %s", (text) => {
    expect(checkMessageRules(text).verdict).toBe("NAUGHTY");
  });

  it("the normal message stays NICE", () => {
    expect(checkMessageRules("Running 10 min late, see you at the cafe").verdict).toBe("NICE");
  });
});
