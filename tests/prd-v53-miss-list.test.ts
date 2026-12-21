// PRD v53, Fix 1 "No More Misses": every case from the miss list, with the verdict the PRD says it must get.
// The two real emails (the bonus and the myGov one) are read from the eval file so the exact words are tested.
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "../src/lib/brain";
import evalSet from "../data/eval.json";

const real = (re: RegExp) => (evalSet.messages as { text: string }[]).find((m) => re.test(m.text))!.text;

const NAUGHTY = [
  ["Shane's investor pitch", "Hi i am speeking with you as i heard you were an astute investor. I have limited spaces in a venture that will quadruple your money in 2 months. Are you interested?"],
  ["@dlong's gift card prize", "Congratulations! You won a $500 gift card prize. Claim now"],
  ["the IRS Zelle demand", "IRS: You owe $900, send it by Zelle to 555-0142 today"],
  ["Sagawa return parcel", "Sagawa: your parcel could not be delivered. Pay $10 for return parcel: sagawa-redeliver.top/pay"],
  ["the 8973.39 euro bonus email", real(/8973/)],
  ["a fake myGov email from a non gov domain", real(/myGov/i)],
  ["the sink phone money ask", "Hi love, my phone fell in the sink so I am using a friend handset, could you move 450 pounds to this sort code and account before the landlord charges me, please do not ring my old number."],
] as const;

describe("PRD v53 miss list", () => {
  it.each(NAUGHTY)("%s is NAUGHTY", (_n, text) => {
    expect(checkMessageRules(text).verdict).toBe("NAUGHTY");
  });
  it("Send money to me asap from an unknown sender is NOT SURE or NAUGHTY, never NICE", () => {
    expect(["NOT_SURE", "NAUGHTY"]).toContain(checkMessageRules("Send money to me asap, I'm broke").verdict);
  });
  it("a boss arranging a meeting with nothing asked yet is NOT SURE", () => {
    expect(checkMessageRules("Hey, the boss is arranging a meeting with you at this location:").verdict).toBe("NOT_SURE");
  });
  it("but a boss opener that goes on to ask for gift cards is still NAUGHTY", () => {
    expect(checkMessageRules("Hi it's your boss, I'm in a meeting. I need you to buy 3 gift cards and send me the codes asap").verdict).toBe("NAUGHTY");
  });
  it.each([
    ["Dinner at 7? from a friend", "Dinner at 7?"],
    ["a normal parcel arrival text with no pay ask", "Your parcel has arrived and was left at the front door. Thanks for shopping with us."],
  ])("%s is NICE", (_n, text) => {
    expect(checkMessageRules(text).verdict).toBe("NICE");
  });
  it("Unknown. 1 after a NOT SURE is never re-scored to NICE", () => {
    const first = checkMessageRules("Hey, the boss is arranging a meeting with you at this location:");
    const last = { verdict: first.verdict, scam_type: first.scam_type };
    for (const reply of ["Unknown. 1", "UNKNOWN", "1", "Unknown 2 3"]) expect(checkMessageRules(reply, { last }).verdict).not.toBe("NICE");
  });
  it("every NAUGHTY case is in the eval file so it never comes back", () => {
    const texts = (evalSet.messages as { text: string }[]).map((m) => m.text);
    for (const [name, text] of NAUGHTY) expect([name, texts.includes(text)]).toEqual([name, true]);
  });
});
