// Bella. 20 Dec: an Open in a new tab note for blank embedded previews (three testers saw a blank preview).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EMBED_NOTE } from "@/components/EmbedBanner";

describe("the embedded preview note", () => {
  it("says what to do in plain words", () => {
    expect(EMBED_NOTE.title).toBe("Preview blank, or something not working?");
    expect(EMBED_NOTE.body).toContain("new browser tab");
    expect(`${EMBED_NOTE.title} ${EMBED_NOTE.body}`).not.toMatch(/[—–]|\bsafe\b/i);
  });
  it("is only shown inside a frame and can be closed", () => {
    const c = readFileSync("src/components/EmbedBanner.tsx", "utf8");
    expect(c).toContain("window.self === window.top");
    expect(c).toContain('sessionStorage.setItem(KEY, "shut")');
    expect(c).toContain('target="_blank"');
    expect(readFileSync("src/components/EmbedHero.tsx", "utf8")).toContain("<EmbedBanner />");
  });
  it("sits in the page and is solid", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    expect(css).toContain(".embed-banner { position: relative;");
    expect(css).toContain("background: #1b2a4a");
  });
});

import { HERO } from "@/components/EmbedHero";
describe("the embedded preview hero", () => {
  it("is an Elf animation. the slogan and two buttons. only in a frame", () => {
    const c = readFileSync("src/components/EmbedHero.tsx", "utf8");
    expect(HERO.title).toBe("Scam text? Text the Elf.");
    expect(c).toContain("window.self !== window.top");
    expect(c).toContain("data-eh-start");
    expect(c).toContain("data-eh-try");
    expect(c).toContain("elf-detective.webp");
    expect(readFileSync("src/app/globals.css", "utf8")).toContain("@keyframes eh-bob");
    expect(readFileSync("src/app/page.tsx", "utf8")).toContain("<EmbedHero sms={SMS_LINK} />");
  });
  it("keeps the new tab note inside the hero instead of above it", () => {
    expect(readFileSync("src/components/EmbedHero.tsx", "utf8")).toContain("<EmbedBanner />");
    expect(readFileSync("src/app/layout.tsx", "utf8")).not.toContain("<EmbedBanner />");
  });
});
