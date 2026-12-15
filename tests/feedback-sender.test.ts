import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { checkMessageRules } from "../src/lib/brain";

// Tester note. 15 Dec 2026 (as passed on by Bella. name held until they agree to be quoted):
// a fake myGov and ATO email from myGov@cbboxing.com with a "View Message" button
// was not flagged as a scam. The email below is rebuilt from the description of
// their screenshots. It is not their exact email.
const EMAIL = "From: myGov <myGov@cbboxing.com>\nSubject: You have a new message To_Reveiw\nATO Logo\nYou have a new secure message in your myGov inbox from the ATO.\nView Message";

describe("the sender must match who the message says it is", () => {
  it("the fake myGov email is NAUGHTY and says the sender does not match", () => {
    const r = checkMessageRules(EMAIL);
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.flags[0].reason).toMatch(/sender says it is myGov.*cbboxing\.com/);
    expect(r.reasons.join(" ")).toMatch(/spelling mistakes/);
  });
  it("the same address pasted with no From line is still NAUGHTY", () => {
    expect(checkMessageRules("myGov myGov@cbboxing.com\nYou have a new message from the ATO.\nView Message").verdict).toBe("NAUGHTY");
  });
  it("only the body. no sender to see. is never NICE", () => {
    const r = checkMessageRules("You have a new message in your myGov inbox from the ATO. View Message");
    expect(r.verdict).toBe("NOT_SURE");
    expect(r.reasons[0]).toContain("I cannot see where that goes or who sent it");
  });
  it("the body with the broken logo and the misspelt subject is NAUGHTY on its own", () => {
    expect(checkMessageRules("ATO Logo\nYou have a new message To_Reveiw in your myGov inbox.\nView Message").verdict).toBe("NAUGHTY");
  });
  it("the Sagawa text from 14 Dec is still NAUGHTY", () => {
    expect(checkMessageRules("佐川急便よりお荷物のお届けにあがりましたが不在の為持ち帰りました。再配達はこちら: https://sagawa-redeliver.top").verdict).toBe("NAUGHTY");
  });
  it("real senders and ordinary mail are not caught by it", () => {
    expect(checkMessageRules("From: myGov <noreply@my.gov.au>\nSubject: New message\nYou have a new message in your myGov inbox. Sign in at my.gov.au to read it.").verdict).toBe("NICE");
    expect(checkMessageRules("Email me at jane@gmail.com about dinner on Friday").verdict).toBe("NICE");
    expect(checkMessageRules("ATO: your tax return has been lodged. No action is needed.").verdict).toBe("NICE");
  });
});

// Two more notes the same day: one tester could not tell what the number was or text it.
// another did not know what was meant to happen.
describe("the number and the steps are spelled out by the START button", () => {
  const button = readFileSync("src/components/StartButton.tsx", "utf8");
  it("shows the number itself as a tap to text link", () => {
    expect(button).toContain("data-start-number");
    expect(button).toContain("href={SMS_LINK}");
  });
  it("says what to do in one line", () => {
    expect(button).toContain("Text START. Then paste your scam.");
  });
});
