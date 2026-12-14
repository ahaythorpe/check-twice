import { plainWords as pw } from "../src/lib/plain-words";
import { beforeEach, describe, expect, it } from "vitest";
import demo from "../data/demo-scams.json";
import { checkMessageRules } from "../src/lib/brain";
import { handleInbound, PICTURE_ONLY } from "../src/lib/handle";
import { hasLink } from "../src/lib/brain";
import { parseInbound } from "../src/lib/linq";
import { lastTurns, resetStore } from "../src/lib/store";

// docs/NEXT_BUILD.md item 6: pasted emails. Each warning sign quotes the email.
const FAKE_NETFLIX = `From: Netflix Billing <billing@netf1ix-support.com>
Reply-To: accounts@secure-payments-desk.net
Subject: Action required: your membership is on hold

Hi, we couldn't process your last payment. Update your card details to keep watching.
Open the attached invoice.html to review your account.`;

const REAL_EMAIL = `From: Sam Lee <sam.lee@gmail.com>
Subject: Saturday

Are we still on for lunch on Saturday? I can book the place near the park.`;

describe("email scams", () => {
  const r = checkMessageRules(FAKE_NETFLIX);

  it("is NAUGHTY, and every quoted warning sign is really in the email", () => {
    expect(r.verdict).toBe("NAUGHTY");
    for (const f of r.flags) if (f.quote) expect(FAKE_NETFLIX).toContain(f.quote);
  });

  it("the sender's name says Netflix but the address is not theirs", () => {
    const sender = r.flags.find((f) => f.quote === "billing@netf1ix-support.com")!;
    expect(sender).toMatchObject({ rule: "R1", source: "Scamwatch" });
    expect(sender.reason).toBe(pw("The sender says it is Netflix, but the address ends in netf1ix-support.com, which isn't theirs."));
  });

  it("spots the reply-to mismatch, the alarming subject and the attachment bait", () => {
    const all = checkMessageRules(FAKE_NETFLIX).reasons.join(" ");
    expect(all).toContain("Replies go to a different address (secure-payments-desk.net)");
    const reasonsOf = (t: string) => checkMessageRules(t).reasons.join(" ");
    expect(reasonsOf("Subject: Security alert\n\nWe noticed something on your account. Open the attached form.")).toContain("The subject line is written to alarm you");
    expect(reasonsOf("Your invoice is ready. Open invoice_3921.html to view it.")).toContain("an attachment of a kind used to hide malware");
  });

  it("a real brand address is not flagged as an impostor", () => {
    const ok = checkMessageRules("From: Australia Post <noreply@auspost.com.au>\nSubject: Your parcel is on its way\n\nYour parcel will arrive tomorrow.");
    expect(ok.reasons.join(" ")).not.toContain("which isn't theirs");
  });

  it("an ordinary email from a friend stays NICE, even with 'see attached'", () => {
    expect(checkMessageRules(REAL_EMAIL).verdict).toBe("NICE");
    expect(checkMessageRules("From: Jo <jo@example.org>\nSubject: Minutes\n\nHi all, see attached minutes from Tuesday.").verdict).toBe("NICE");
  });
});

// The 10 real-style scams and 2 genuine messages (data/demo-scams.json).
describe("the demo set: 10 scams and 2 genuine messages", () => {
  it("has the mix Bella asked for", () => {
    expect(demo.items).toHaveLength(12);
    expect(demo.items.filter((d) => d.expected === "NICE")).toHaveLength(2);
    expect(new Set(demo.items.map((d) => d.kind))).toEqual(new Set(["sms", "email", "screenshot"]));
  });

  it.each(demo.items)("$label is $expected", (d) => {
    const r = checkMessageRules(d.text);
    expect(r.verdict).toBe(d.expected);
    if (d.expected === "NICE") return;
    expect(r.flags.filter((f) => f.quote).length).toBeGreaterThanOrEqual(1);
    for (const f of r.flags) if (f.quote) expect(d.text).toContain(f.quote);
    expect(r.santa).toMatch(/^🎅 Santa's pick/);
    expect(r.reply).not.toMatch(/\bsafe\b/i);
  });

  it("carries no phone numbers or email addresses", () => {
    const all = JSON.stringify(demo.items.map((d) => d.text));
    expect(all).not.toMatch(/\b(?:\+?61|0)4\d{2} ?\d{3} ?\d{3}\b/);
    expect(all).not.toContain("@");
  });
});

describe("a picture with no words in iMessage", () => {
  beforeEach(() => resetStore());
  const picture = { event_type: "message.received", event_id: "evt_pic", data: { chat: { id: "c1", is_group: false }, sender_handle: { handle: "+61400111222", is_me: false }, direction: "inbound", service: "iMessage", parts: [{ type: "media", url: "https://cdn.example/x.jpg" }] } };

  it("gets one kind reply instead of silence, with no link, and nothing about the picture is kept", async () => {
    const msg = parseInbound(picture)!;
    expect(msg).toMatchObject({ text: "", media: true });
    const sent: string[] = [];
    await handleInbound(msg, async (_c, t) => (sent.push(t), { ok: true, status: 202 }), undefined, async () => undefined);
    expect(sent).toEqual([PICTURE_ONLY]);
    expect(hasLink(PICTURE_ONLY)).toBe(false);
    expect(JSON.stringify(await lastTurns())).not.toContain("cdn.example");
  });

  it("an empty message with no picture is still ignored", () => {
    expect(parseInbound({ ...picture, data: { ...picture.data, parts: [] } })).toBeUndefined();
  });
});
