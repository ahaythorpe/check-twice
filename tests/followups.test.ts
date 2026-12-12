import { describe, expect, it } from "vitest";
import { checkMessageRules, hasLink, WELCOME_SAMPLE } from "../src/lib/brain";

const scam = checkMessageRules("Your Linkt toll account is overdue. Avoid a $150 fine: linkt-payments.info");
const nice = checkMessageRules("Running 10 min late, see you at the cafe");

describe("follow-ups", () => {
  it("flagged verdicts end by offering the steps", () => {
    expect(scam.reply.endsWith("Reply STOP IT for the steps.")).toBe(true);
    expect(scam.reply.length).toBeLessThanOrEqual(320);
  });

  it("NICE does not offer follow-ups", () => {
    expect(nice.reply).not.toContain("STOP IT");
  });

  it.each([
    ["STOP IT", "STOP"],
    ["stop it!", "STOP"],
    ["yes", "STOP"],
    ["Yes please", "STOP"],
    ["1", "WARN"],
    ["FAMILY", "WARN"],
    ["WARN", "WARN"],
    ["2", "REPORT"],
    ["report", "REPORT"],
    ["3", "REAL"],
    ["REAL", "REAL"],
  ])("%s after a scam means %s", (text, cmd) => {
    expect(checkMessageRules(text, { last: scam }).command).toBe(cmd);
  });

  it("1 or FAMILY gives the forwardable family warning, word for word from the PRD", () => {
    const r = checkMessageRules("FAMILY", { last: scam });
    expect(r.reply).toBe('Copy and forward this:\n"📌 Family heads-up from the Elf: a fake toll fine text is going around. Don\'t tap the link. Forward it to Check Twice instead."');
    expect(checkMessageRules("1", { last: scam }).reply).toBe(r.reply);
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
    expect(r.reply.startsWith("🧝 Elf on duty. Forward me any weird text and I'll check it twice, then stamp it NAUGHTY or NICE. No links, no judgement.")).toBe(true);
    expect(r.reply).toContain(WELCOME_SAMPLE);
    expect(hasLink(r.reply)).toBe(false);
    expect(checkMessageRules(WELCOME_SAMPLE).verdict).toBe("NAUGHTY");
  });

  it("the first reply offers the steps but has no links", () => {
    const r = checkMessageRules("Your Linkt toll account is overdue. Avoid a $150 fine: linkt-payments.info", { noLinks: true });
    expect(r.reply).toContain("Reply STOP IT");
    expect(hasLink(r.reply)).toBe(false);
  });
});
