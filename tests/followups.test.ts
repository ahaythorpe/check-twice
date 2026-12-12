import { describe, expect, it } from "vitest";
import { checkMessageRules, hasLink, WELCOME_SAMPLE } from "../src/lib/brain";

const scam = checkMessageRules("Your Linkt toll account is overdue. Avoid a $150 fine: linkt-payments.info");
const nice = checkMessageRules("Running 10 min late, see you at the cafe");

describe("numbered follow-ups", () => {
  it("flagged verdicts offer 1 / YES, 2 and 3", () => {
    expect(scam.reply).toContain("Reply 1 (or YES)");
    expect(scam.reply).toContain("2 Report it");
    expect(scam.reply).toContain("3 Find the real number");
    expect(scam.reply.length).toBeLessThanOrEqual(320);
  });

  it("NICE does not offer follow-ups", () => {
    expect(nice.reply).not.toContain("Reply 1");
  });

  it.each([
    ["1", "WARN"],
    ["yes", "WARN"],
    ["Yes please", "WARN"],
    ["WARN", "WARN"],
    ["2", "REPORT"],
    ["report", "REPORT"],
    ["3", "REAL"],
    ["REAL", "REAL"],
  ])("%s after a scam means %s", (text, cmd) => {
    expect(checkMessageRules(text, { last: scam }).command).toBe(cmd);
  });

  it("1 gives a forwardable family warning naming the brand", () => {
    const r = checkMessageRules("1", { last: scam });
    expect(r.reply).toContain("Copy and forward this");
    expect(r.reply).toContain("Linkt");
  });

  it("2 gives Scamwatch with a ready-to-paste summary and ReportCyber", () => {
    const r = checkMessageRules("2", { last: scam });
    expect(r.reply).toContain("scamwatch.gov.au");
    expect(r.reply).toContain('"I received a fake toll or fine text pretending to be Linkt.');
    expect(r.reply).toContain("cyber.gov.au");
  });

  it("3 gives the official contact", () => {
    expect(checkMessageRules("3", { last: scam }).reply).toContain("linkt.com.au");
  });

  it("numbers and YES mean nothing special without a flagged check", () => {
    expect(checkMessageRules("1").command).toBe("HELP");
    expect(checkMessageRules("1", { last: nice }).command).toBe("HELP");
    expect(checkMessageRules("yes").command).toBeUndefined();
  });

  it("START welcomes with a link-free sample, and the sample itself is NAUGHTY", () => {
    const r = checkMessageRules("START");
    expect(r.reply).toContain(WELCOME_SAMPLE);
    expect(hasLink(r.reply)).toBe(false);
    expect(checkMessageRules(WELCOME_SAMPLE).verdict).toBe("NAUGHTY");
  });

  it("the first reply keeps follow-ups but no links", () => {
    const r = checkMessageRules("Your Linkt toll account is overdue. Avoid a $150 fine: linkt-payments.info", { noLinks: true });
    expect(r.reply).toContain("Reply 1");
    expect(hasLink(r.reply)).toBe(false);
  });
});
