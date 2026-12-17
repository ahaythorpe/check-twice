// @duc-34's second note. 17 Dec: mark the risky phrases and copy the family reply in one tap.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("@duc-34: marked words and a one tap family message", () => {
  it("labels the marked message", () => {
    expect(readFileSync("src/components/VerdictCard.tsx", "utf8")).toContain("Your message. Risky words marked");
  });
  it("shows the family message with its own copy button", () => {
    const now = readFileSync("src/components/DoNow.tsx", "utf8");
    expect(now).toContain("navigator.clipboard.writeText(familyNote(result))");
    expect(now).toContain("Copy family message");
  });
});
