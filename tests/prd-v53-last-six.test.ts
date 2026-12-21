// PRD v53 Fix 3 "Last Six": six eval scams that were only NOT SURE, in fresh words, next to genuine messages that look like them.
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "../src/lib/brain";

describe("the last six are NAUGHTY in other words too", () => {
  it.each([
    ["refund by gift card", "Your eBay order for a MacBook ($1,899) is confirmed. If this was not you ring us and we will refund you with gift cards."],
    ["daily pay job", "Hi, I am Tom, a recruiter. Your resume stood out. Make $250 to $600 a day working from home. Message me on WhatsApp"],
    ["pending payment and a number", "ANZ: a transaction of $890.00 is pending. Not you? Call 1300 555 010 now."],
    ["wrong number crypto", "Oh wrong number! You seem kind though. I trade crypto for a living. Do you invest?"],
    ["prize and bank details", "You are the winner of $20,000 in the Woolworths giveaway. Reply with your bank details to claim."],
    ["landlord changed banks", "Hello, your landlord here. We have a new bank account, please send the rent to BSB 062-111 Account 99887766"],
  ])("%s", (_n, text) => {
    expect(checkMessageRules(text).verdict).toBe("NAUGHTY");
  });
  it.each([
    "Your payment to Netflix is pending. It will show in the app tomorrow.",
    "Your refund of $40 is on its way back to your card. Thanks for shopping with us.",
    "Thanks for the gift card, I got a lovely jumper with it!",
    "Sorry, wrong number!",
    "We won the raffle at school! The kids are so happy",
    "The new job is great, they said I can start on Monday",
    "I changed banks last month, the new app is much better",
  ])("leaves a genuine message alone: %s", (text) => {
    expect(checkMessageRules(text).verdict).not.toBe("NAUGHTY");
  });
});
