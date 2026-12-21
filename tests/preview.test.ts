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
const words = (b: { kind: string; text?: string; src?: string }) => (b.kind === "text" ? b.text : b.src);
    expect(lines.map(words)).toEqual(["START", start.reply, PREVIEW_SCAM, ...chatBubbles(verdict).map(words)]);
    expect(words(lines[3])).toMatch(/^🔴 NAUGHTY/);
    expect(words(lines[4])).toBe("/art/gif/seal-naughty.gif");
    expect(lines.at(-1)).toMatchObject({ from: "elf", text: verdict.santa });
  });
  it("keeps the line breaks and the numbered warning signs", () => {
    const reply = lines.slice(3).map((l) => (l.kind === "text" ? l.text : "")).join("\n\n");
    expect(reply).toContain("Warning signs:\n\n1) ");
    expect(reply).toContain("\n👉 Do this now:\n\n");
  });
  it("the first reply (to START) has no link in it", () => {
    expect(lines[1].kind === "text" && /\.(com|au|help)\b/.test(lines[1].text)).toBe(false);
  });
  // Bella, 15 Dec: the phone on the home page must be the real chat you can type in. not a recording.
  it("the home page phone is the live chat. opened with the real START reply", () => {
    const page = readFileSync("src/app/page.tsx", "utf8");
    expect(page).toContain('<ElfChat home sms={SMS_LINK} welcome={checkMessageRules("START", { noLinks: true }).reply} />');
    expect(page).not.toContain("ChatPreview");
    const chat = readFileSync("src/components/ElfChat.tsx", "utf8");
    expect(chat).toContain('askBrain(');
    expect(chat).toContain("<textarea");
  });
});
