// Bella (18 Dec): the family message looks like a text message and tapping it copies it.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("the family message bubble", () => {
  const card = readFileSync("src/components/DoNow.tsx", "utf8");
  it("is a button that copies the short family message", () => {
    expect(card).toMatch(/data-family-bubble onClick=\{copyShort\}/);
    expect(card).toContain("Tap the message to copy it");
  });
  it("looks like a sent text message and wraps long words", () => {
    expect(readFileSync("src/app/globals.css", "utf8")).toMatch(/\.msg-bubble \{[^}]*background: #1f7aec[^}]*overflow-wrap: anywhere/);
  });
});
