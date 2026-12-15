import { describe, expect, it } from "vitest";
import { checkMessageRules } from "../src/lib/brain";

// Bella's final polish list. 15 Dec: four messages the Elf must never wave through.
const verdict = (text: string) => checkMessageRules(text).verdict;

describe("v3.5.4 detection", () => {
  it.each([
    "Hi the meeting has moved. Come to 14 Harbour Street Level 3 at 2pm today.",
    "Your appointment is confirmed. The new address is 88 King Road Unit 4. Please arrive early.",
    "We are now meeting at 27 Station Lane instead. See you there at 6.",
  ])("an address or meeting place from an unknown sender is NOT SURE: %s", (text) => {
    expect(verdict(text)).toBe("NOT_SURE");
  });

  it.each(["Hi this is your boss. Are you at your desk? I need you to do something for me quickly.", "Hi the boss is arranging a meeting. Are you free?", "It's the CEO. I'm in a meeting and can't talk. Text me back now."])("a boss text is NOT SURE at least: %s", (text) => {
    expect(verdict(text)).not.toBe("NICE");
  });

  it("myGov sent from cbboxing.com is NAUGHTY", () => {
    expect(verdict("From: myGov <noreply@cbboxing.com>\nSubject: You have a new message\nYou have 1 new message in your myGov inbox. Sign in to view it.")).toBe("NAUGHTY");
  });

  it("a sagawa-redeliver.top link is NOT SURE or NAUGHTY", () => {
    expect(verdict("佐川急便よりお荷物のお届けにあがりましたが不在の為持ち帰りました。再配達はこちら: https://sagawa-redeliver.top")).not.toBe("NICE");
    expect(verdict("Your parcel could not be delivered. Rebook here: https://sagawa-redeliver.top")).not.toBe("NICE");
  });

  it("a plan from someone you know with a time and place is still NICE", () => {
    expect(verdict("Are you free on Saturday for dinner at ours?")).toBe("NICE");
    expect(verdict("See you at 7")).toBe("NICE");
  });
});
