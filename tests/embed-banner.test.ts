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
    expect(c).toContain("isEmbedded()");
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
    expect(c).toContain("isEmbedded()");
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

describe("knowing it is a preview", () => {
  it("counts a frame. a visit from Merry Shipmas and ?embed=1", () => {
    const e = readFileSync("src/lib/embedded.ts", "utf8");
    expect(e).toContain("window.self !== window.top");
    expect(e).toContain("merryshipmas");
    expect(e).toContain('"embed") === "1"');
  });
  it("puts the new tab note first in the preview with the reason", () => {
    const h = readFileSync("src/components/EmbedHero.tsx", "utf8");
    expect(h.indexOf("<EmbedBanner />")).toBeLessThan(h.indexOf("eh-stage"));
    expect(EMBED_NOTE.body).toContain("Why:");
  });
});

describe("the reason is never hidden", () => {
  it("shows in a short frame too", () => {
    expect(readFileSync("src/app/globals.css", "utf8")).not.toContain(".embed-banner-body { display: none; }");
  });
});

describe("the instant cover", () => {
  it("is plain HTML in the layout, fades when ready and by itself after four seconds", () => {
    expect(readFileSync("src/app/layout.tsx", "utf8")).toContain('id="cover"');
    const css = readFileSync("src/app/globals.css", "utf8");
    expect(css).toContain("animation: cover-out 0.5s ease 4s forwards");
    expect(css).toContain(':root[data-ready="1"] .page-cover');
    expect(readFileSync("src/components/EmbedFlag.tsx", "utf8")).toContain('dataset.ready = "1"');
  });
});
