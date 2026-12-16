import { describe, expect, it } from "vitest";
import { ASK_SENDER, checkMessageRules, WHAT_CHANGES } from "../src/lib/brain";
import { EVAL_ITEMS } from "../src/lib/evalscore";
import { chatBubbles, nextLast } from "../src/lib/webchat";

// Tester note from @conrs (Merry Shipmas feedback inbox, 13 Dec 2026 11:42): the
// examples were easy, but a message they wrote themselves got "Not sure".
describe("@conrs: ordinary hand-written messages come back NICE", () => {
  const everyday = EVAL_ITEMS.filter((m) => (m as { everyday?: boolean }).everyday);
  it("20 everyday messages are in the eval, and none is flagged", () => {
    expect(everyday).toHaveLength(20);
    for (const m of everyday) expect([m.id, checkMessageRules(m.text).verdict]).toEqual([m.id, (m as { money_ask?: boolean }).money_ask ? "NOT_SURE" : "NICE"]); // a money request is asked about. never waved through (v3.6.5)
  });
  it.each(["Can you call me urgently when you get this? Nothing bad, just need the car keys.", "Don't forget to pay the electricity bill today, it is overdue!", "I locked myself out again, are you home? Need the spare key asap", "Hello dad, can you help me with my tax return this weekend?"])("was flagged before, NICE now: %s", (t) => {
    expect(checkMessageRules(t).verdict).toBe("NICE");
  });
  it("pressure words still count when there is a link, a brand or an ask", () => {
    expect(checkMessageRules("URGENT: your account is suspended, log in at secure-account-update.com").verdict).not.toBe("NICE");
    expect(checkMessageRules("Westpac: your card is locked. Call us immediately.").verdict).not.toBe("NICE");
    expect(checkMessageRules("Urgent, send me the verification code now").verdict).toBe("NAUGHTY");
  });
  it("no scam was let off: new number or a broken phone plus a money ask is still NAUGHTY", () => {
    expect(checkMessageRules("Hi Mum, I dropped my phone, this is my new number. Can you help me pay a bill today?").verdict).toBe("NAUGHTY");
    expect(checkMessageRules("Hi Mum, my phone broke so I'm using a friend's. Can you send $900 today?").verdict).toBe("NAUGHTY");
  });
});

describe("@conrs: a NOT SURE never ends in a shrug", () => {
  const unsure = checkMessageRules("Hey its Sam, got a new number, save this one!");
  it("says what would change the verdict and asks one question", () => {
    expect(unsure.verdict).toBe("NOT_SURE");
    expect(unsure.change).toBe(WHAT_CHANGES);
    expect(unsure.ask).toBe(ASK_SENDER);
    expect(unsure.reply).toContain(ASK_SENDER); // v3.16.2: the question is in the verdict bubble. what would change it stays on the card
    expect(unsure.reply).toContain("Reply KNOWN or UNKNOWN");
    expect(unsure.reply.length).toBeLessThanOrEqual(480);
  });
  it("NAUGHTY and NICE verdicts do not ask", () => {
    expect(checkMessageRules("Running late, see you soon").ask).toBeUndefined();
    expect(checkMessageRules("Enter your card PIN at anz-secure-login.com").ask).toBeUndefined();
  });
  it("KNOWN re-stamps a personal message NICE, with the seal", () => {
    const r = checkMessageRules("known", { last: unsure });
    expect(r.command).toBe("KNOWN");
    expect(r.verdict).toBe("NICE");
    expect(chatBubbles(r)[1]).toMatchObject({ kind: "image", src: "/art/gif/seal-nice.gif" });
    expect(nextLast(r, nextLast(unsure))?.verdict).toBe("NICE");
  });
  it("UNKNOWN re-stamps it NAUGHTY", () => {
    const r = checkMessageRules("UNKNOWN", { last: unsure });
    expect(r.verdict).toBe("NAUGHTY");
    expect(chatBubbles(r)[1]).toMatchObject({ src: "/art/gif/seal-naughty.gif" });
  });
  it("a link or account message from someone you know stays NOT SURE", () => {
    const link = checkMessageRules("Westpac: your card is locked. Call us immediately.");
    expect(link.verdict).toBe("NOT_SURE");
    const r = checkMessageRules("KNOWN", { last: link });
    expect(r.verdict).toBe("NOT_SURE");
    expect(r.reply).toContain("Still NOT SURE");
  });
  it("KNOWN means nothing on its own and never clears a NAUGHTY", () => {
    expect(checkMessageRules("known").command).toBeUndefined();
    expect(checkMessageRules("known", { last: checkMessageRules("Enter your card PIN at anz-secure-login.com") }).verdict).toBe("NAUGHTY");
  });
});
