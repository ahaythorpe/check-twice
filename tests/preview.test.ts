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
    expect(reply).toContain("Warning signs:\n\n1) ");
    expect(reply).toContain("\nDo this now: ");
  });
  it("the first reply (to START) has no link in it", () => {
    expect(lines[1].kind === "text" && /\.(com|au|help)\b/.test(lines[1].text)).toBe(false);
  });
  // Bella, 15 Dec: the phone on the home page must be the real chat you can type in. not a recording.
  it("the home page phone is the live chat. opened with the real START reply", () => {
    const page = readFileSync("src/app/page.tsx", "utf8");
    expect(page).toContain('<ElfChat home welcome={checkMessageRules("START", { noLinks: true }).reply} />');
    expect(page).not.toContain("ChatPreview");
    const chat = readFileSync("src/components/ElfChat.tsx", "utf8");
    expect(chat).toContain('fetch("/api/brain"');
    expect(chat).toContain("<textarea");
  });
});
