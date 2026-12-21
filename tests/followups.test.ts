import { plainWords as pw } from "../src/lib/plain-words";
import { describe, expect, it } from "vitest";
import { checkMessageRules, hasLink, WELCOME_SAMPLE } from "../src/lib/brain";

const scam = checkMessageRules("Your Linkt toll account is overdue. Avoid a $150 fine: linkt-payments.info");
const nice = checkMessageRules("Running 10 min late, see you at the cafe");

describe("follow-ups", () => {
  it("flagged verdicts come with Santa's pick, and the verdict bubble stays short", () => {
    expect(scam.santa).toBe(pw("🎅 Santa's pick: reply 1 and I'll write your Scamwatch report.\n\nOr reply:\n\n2 for the real number and what to say\n\n3 to warn your family\n\nBLOCK to stop them texting you\n\nSTOP IT to go through every step"));
    expect(scam.reply.length).toBeLessThanOrEqual(480);
  });

  it("Santa picks the bank's number for a bank scam and the family warning for Hi Mum", () => {
    expect(checkMessageRules("CommBank: unusual login. Verify your account now or it will be locked: commbank-secure-login.net").santa).toMatch(/^🎅 Santa's pick: reply 2 for the real number/);
    expect(checkMessageRules("Hi Mum, this is my new number. Can you help me pay a bill today?").santa).toMatch(/^🎅 Santa's pick: reply 3 and I'll write a warning for your family/);
    expect(nice.santa).toBeUndefined();
  });

  it("NICE does not offer follow-ups", () => {
    expect(nice.reply).not.toContain("STOP IT");
    expect(nice.reply).not.toContain("Santa");
  });

  it.each([
    ["STOP IT", "STOP"],
    ["stop it!", "STOP"],
    ["yes", "STOP"],
    ["Yes please", "STOP"],
    ["1", "REPORT"],
    ["report", "REPORT"],
    ["2", "REAL"],
    ["REAL", "REAL"],
    ["3", "WARN"],
    ["FAMILY", "WARN"],
    ["WARN", "WARN"],
    ["BLOCK", "BLOCK"],
    ["block it", "BLOCK"],
  ])("%s after a scam means %s", (text, cmd) => {
    expect(checkMessageRules(text, { last: scam }).command).toBe(cmd);
  });

  it("1: the Report Elf writes the Scamwatch report from the check", () => {
    const r = checkMessageRules("1", { last: scam });
    expect(r.reply).toContain("scamwatch.gov.au");
    expect(r.reply).toMatch(/"On \d{1,2} \w+ \d{4} I got a message pretending to be Linkt\. It was a fake toll or fine\. Warning signs: .*impersonation.*\. I did not click the link or pay\."/);
    expect(r.reply).toContain("cyber.gov.au");
  });

  it("2: the Phone Book Elf gives a bank's verified number and the words to say", () => {
    const bank = checkMessageRules("NAB: your account is locked. Verify your account now: nab-secure-login.net");
    const r = checkMessageRules("2", { last: bank });
    expect(r.reply).toContain("the real NAB number is 13 22 65 (choose option 3)");
    expect(r.reply).toContain('"I clicked a link in a scam message pretending to be NAB.');
    expect(r.reply).toContain("Please freeze my card");
    expect(r.reply).toContain("IDCARE: 1800 595 160");
  });

  it("2: with no phone line on file it never invents a number", () => {
    const r = checkMessageRules("2", { last: scam }); // Linkt is not in the phone book
    expect(r.reply).toContain("linkt.com.au");
    expect(r.reply).toContain("the number on the back of your card");
    expect(r.reply.replace("1800 595 160", "")).not.toMatch(/\b1[38]\d{2} ?\d{2,3} ?\d{2,3}\b/);
    const post = checkMessageRules("2", { last: checkMessageRules("AusPost: your parcel is on hold. Pay the $1.99 fee: auspost-redeliver.help/pay") });
    expect(post.reply).toContain("forward scam messages to scams@auspost.com.au");
  });

  it("3 or FAMILY gives the forwardable family warning, word for word from the PRD", () => {
    const r = checkMessageRules("FAMILY", { last: scam });
    expect(r.reply).toBe('Copy and forward this:\n"📌 Family heads-up from the Elf: a fake toll fine text is going around. Don\'t tap the link. Forward it to Check Twice instead."');
    expect(checkMessageRules("3", { last: scam }).reply).toBe(r.reply);
  });

  it("BLOCK gives the steps for iPhone and Android, from the makers' own help pages", () => {
    const r = checkMessageRules("BLOCK", { last: scam });
    expect(r.reply).toContain("On an iPhone:\n1) Open the conversation\n2) Tap the contact at the top\n3) Scroll down\n4) Tap Block Caller");
    expect(r.reply).toContain("On an Android phone:\n1) Touch and hold the conversation\n2) Tap Block\n3) Tap Report spam\n4) Tap OK");
  });

  it("numbers and YES mean nothing special without a flagged check", () => {
    expect(checkMessageRules("1").command).toBe("HELP");
    expect(checkMessageRules("1", { last: nice }).command).toBe("HELP");
    expect(checkMessageRules("yes").command).toBeUndefined();
  });

  it("START welcomes with a link-free sample, and the sample itself is NAUGHTY", () => {
    const r = checkMessageRules("START");
    expect(r.reply.startsWith(pw("Detective Elf on duty with tinsel on my hat. Forward me any weird text and I'll check it twice, then stamp it NAUGHTY or NICE. No links, no judgement."))).toBe(true);
    expect(r.reply).toContain(WELCOME_SAMPLE);
    expect(hasLink(r.reply)).toBe(false);
    expect(checkMessageRules(WELCOME_SAMPLE).verdict).toBe("NAUGHTY");
  });

  it("the first reply and Santa's pick have no links", () => {
    const r = checkMessageRules("Your Linkt toll account is overdue. Avoid a $150 fine: linkt-payments.info", { noLinks: true });
    expect(hasLink(r.reply)).toBe(false);
    expect(hasLink(r.santa!)).toBe(false);
  });
});
