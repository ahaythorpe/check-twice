// PRD v53 section 5: START on the first screen, 16 px reading text, 44 px tap targets, no repeated verdict lines.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const page = readFileSync("src/app/page.tsx", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");
const card = readFileSync("src/components/VerdictCard.tsx", "utf8");

describe("PRD v53 polish", () => {
  it("START comes before the snow globe gap, so a phone shows it without scrolling", () => {
    expect(page.indexOf("<StartButton />")).toBeGreaterThan(0);
    expect(page.indexOf("<StartButton />")).toBeLessThan(page.indexOf("data-globe-room"));
  });
  it("the games fit a phone: a 2x screen used to stretch them to 606 px on a 390 px page", () => {
    expect(page).toMatch(/data-explore className="grid grid-cols-1 /); // minmax(0, 1fr), so a canvas can not widen its column
  });
  it("the Elf's bubbles never sit on START on a phone", () => {
    const elf = readFileSync("src/components/AskElf.tsx", "utf8");
    expect(elf).toContain("const greetSeen = greet && !open && !startShowing;");
    expect(elf).toContain("const tipSeen = tip && !greet && !open && !aside && !startShowing;");
  });
  it("has the feedback form on the Feedback page as well as on Home", () => {
    expect(readFileSync("src/app/learned/page.tsx", "utf8")).toContain("<FeedbackForm />");
    expect(page).toContain("<FeedbackForm />");
    const learned = readFileSync("src/app/learned/page.tsx", "utf8");
    expect(learned).toMatch(/href="#feedback"[^>]*>\s*✍️ Send your feedback/);
    expect(page).toContain('href="/learned#feedback"');
    expect(readFileSync("src/components/HomeCheck.tsx", "utf8")).toContain('href="/learned#feedback"');
  });
  it("writes You said and We changed in solid letters, not stripes", () => {
    expect(readFileSync("src/app/learned/page.tsx", "utf8").match(/cane-letters cane-plain/g)).toHaveLength(2);
    expect(css).toMatch(/\.cane-letters\.cane-plain \{ background: none;/);
  });
  it("lets the scene show: no tinted panel over it, and the chat link is dark on cream", () => {
    expect(css.lastIndexOf(".scene-sheet { background: transparent;")).toBeGreaterThan(css.lastIndexOf(".scene-sheet { background: color-mix"));
    expect(css).toContain(".scene-sheet [data-chat-link] { color: #1b1b1b;");
  });
  it("the notes over the scene are frosted glass with dark words, not green strips", () => {
    expect(css).toMatch(/main \.scene-note,[\s\S]{0,700}backdrop-filter: blur\(9px\)/);
    expect(css).toMatch(/rgb\(255 255 255 \/ 0\.84\)[^}]*color: #10233f/);
  });
  it("keeps the words on the glass clear: nearly solid with dark heavy text", () => {
    const last = css.slice(css.lastIndexOf("Clearer words on the glass"));
    expect(last).toMatch(/\.tour-way \{[^}]*0\.96\)[^}]*color: #0b1a30; font-weight: 700/);
  });
  it("keeps the 16 px floor and the 44 px summaries", () => {
    expect(css).toMatch(/\.text-xs, \.text-sm\):not\([^{]*\{ font-size: 16px;/);
    expect(css).toContain("main summary { min-height: 44px; }");
  });
  it("the card goes badge, then do this now, then reasons", () => {
    expect(card.indexOf("data-badge")).toBeLessThan(card.indexOf("<DoNow"));
    expect(card.indexOf("<DoNow")).toBeLessThan(card.indexOf("data-reasons"));
    expect(card).toContain("data-risk className"); // nothing was taken off the card
  });
});
