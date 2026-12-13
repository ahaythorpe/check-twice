import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { checkMessageRules } from "../src/lib/brain";
import { chatBubbles, PREVIEW_SCAM, previewScript } from "../src/lib/webchat";

// Bella, 13 Dec: the phone on the home page must show the real messages, with
// the real formatting and order, not a shortened mock-up.
describe("home page phone preview", () => {
  const lines = previewScript();
  it("plays START, the real welcome, the scam, then the real replies in order", () => {
    const start = checkMessageRules("START", { noLinks: true });
    const verdict = checkMessageRules(PREVIEW_SCAM);
    expect(lines.map((l) => (l.kind === "text" ? l.text : l.src))).toEqual(["START", start.reply, PREVIEW_SCAM, verdict.reply, "/art/gif/seal-naughty.gif", ...chatBubbles(verdict).slice(2).map((b) => (b.kind === "text" ? b.text : b.src))]);
    expect(lines.at(-1)).toMatchObject({ from: "elf", text: verdict.santa });
  });
  it("keeps the line breaks and the numbered warning signs", () => {
    const reply = lines[3].kind === "text" ? lines[3].text : "";
    expect(reply).toContain("Warning signs:\n1) ");
    expect(reply).toContain("\nDo this now: ");
  });
  it("the first reply (to START) has no link in it", () => {
    expect(lines[1].kind === "text" && /\.(com|au|help)\b/.test(lines[1].text)).toBe(false);
  });
  it("the component has no made-up reply text of its own", () => {
    const src = readFileSync("src/components/ChatPreview.tsx", "utf8");
    expect(src).not.toContain("Fake parcel fee");
    expect(src).toContain("whitespace-pre-wrap");
  });
});
