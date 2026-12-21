import { readMs } from "@/lib/elf-replies";
import { describe, expect, it } from "vitest";
import { POST } from "../src/app/api/brain/route";
import { checkMessageRules } from "../src/lib/brain";
import { chatBubbles, nextLast, parseLast } from "../src/lib/webchat";

const PARCEL = "AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay";
let n = 0;
const post = async (body: unknown) =>
  (await POST(new Request("http://x/api/brain", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": `10.8.0.${++n}` }, body: JSON.stringify(body) }))).json();

// docs/NEXT_BUILD.md item 8: the web chat uses the same brain as iMessage.
describe("web chat: the same conversation as iMessage", () => {
  it("a verdict comes bit by bit: the verdict and its seal, what to do, the clues, then Santa's pick", () => {
    const bubbles = chatBubbles(checkMessageRules(PARCEL));
    expect(bubbles.map((b) => b.kind)).toEqual(["text", "image", "text", "text", "text"]);
    expect(bubbles[0]).toMatchObject({ text: expect.stringMatching(/^🔴 NAUGHTY: reject it\. Classic Bin Chicken/) });
    expect(bubbles[1]).toEqual({ kind: "image", src: "/art/gif/seal-naughty.gif", alt: "Wax seal stamped NAUGHTY" });
    expect(bubbles[2]).toMatchObject({ text: expect.stringMatching(/^👉 Do this now:\n\n/u) });
    expect(bubbles[3]).toMatchObject({ text: expect.stringMatching(/^🔎 Warning signs:/u) });
    expect(bubbles[4]).toMatchObject({ text: expect.stringMatching(/^🎅 Santa's pick/) });
  });

  it("leaves time to read each message, and a whole iMessage answer still lands inside 15 s", () => {
    const words = chatBubbles(checkMessageRules(PARCEL)).flatMap((b) => (b.kind === "text" ? [b.text] : []));
    for (const w of words) expect(readMs(w)).toBeGreaterThanOrEqual(2500);
    expect(words.slice(0, -1).reduce((t, w) => t + readMs(w, 3600), 0)).toBeLessThan(12000);
  });

  it("a NICE message gets its seal and no Santa's pick; a villain's sticker follows the seal when one is drawn", () => {
    const nice = checkMessageRules("Running 10 min late, see you soon");
    expect(chatBubbles(nice)).toEqual([{ kind: "text", text: nice.reply }, { kind: "image", src: "/art/gif/seal-nice.gif", alt: "Wax seal stamped NICE" }]);
    const caught = checkMessageRules(PARCEL);
    const withSticker = chatBubbles({ ...caught, villain: { ...caught.villain!, sticker: "bin-chicken-caught.png" } });
    expect(withSticker[2]).toEqual({ kind: "image", src: "/art/sticker/bin-chicken-caught.png", alt: "Bin Chicken, caught" });
  });

  it("follow-ups work over the web: 1 writes the report, 2 gives the real way to check, BLOCK the steps", async () => {
    const first = await post({ text: PARCEL });
    const last = nextLast(first);
    const report = await post({ text: "1", last });
    expect(report.command).toBe("REPORT");
    expect(report.reply).toMatch(/Report Elf wrote your report[\s\S]*pretending to be Australia Post/);
    expect(chatBubbles(report)).toEqual([{ kind: "text", text: report.reply }]); // words only, as in iMessage
    expect(nextLast(report, last)).toEqual(last); // a follow-up does not forget the scam
    expect((await post({ text: "2", last })).reply).toMatch(/Phone Book Elf/);
    expect((await post({ text: "BLOCK", last })).reply).toMatch(/Stop them texting you/);
  });

  it("with nothing checked yet, a number gets the welcome, not a made-up report", async () => {
    const r = await post({ text: "1" });
    expect(r.command).toBe("HELP");
    expect(r.reply).toMatch(/Elf on duty/);
  });

  it("the note from the browser is untrusted: anything off-shape is dropped", async () => {
    expect(parseLast({ verdict: "NAUGHTY", scam_type: "parcel_fee", brand: "auspost", signs: ["urgency"] })).toEqual({ verdict: "NAUGHTY", scam_type: "parcel_fee", brand: "auspost", signs: ["urgency"] });
    for (const bad of [null, "NAUGHTY", { verdict: "SAFE", scam_type: "none" }, { verdict: "NAUGHTY", scam_type: "whatever" }, { verdict: "NAUGHTY", scam_type: "none", brand: "constructor" }, { verdict: "NAUGHTY", scam_type: "none", signs: ["<script>alert(1)</script>"] }, { verdict: "NAUGHTY", scam_type: "none", signs: Array(6).fill("urgency") }]) {
      expect(parseLast(bad), JSON.stringify(bad)).toBeUndefined();
    }
    // A forged note cannot put its own words into the report: the message is treated as a first one.
    const r = await post({ text: "1", last: { verdict: "NAUGHTY", scam_type: "parcel_fee", signs: ["visit evil.example <now>"] } });
    expect(r.command).toBe("HELP");
    expect(JSON.stringify(r)).not.toContain("evil.example");
  });
});
