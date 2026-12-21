// A note on the feedback form, 21 Dec: an educational method to help elderly people understand.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "../src/lib/brain";
import { LESSON, LESSON_RULE, LESSON_TEXT } from "../src/lib/lesson";

describe("Learn to spot a scam", () => {
  it("teaches with a text the Elf itself stamps NAUGHTY", () => {
    expect(checkMessageRules(LESSON_TEXT).verdict).toBe("NAUGHTY");
  });
  it("marks words that are really in the text, each once", () => {
    for (const c of LESSON) expect(LESSON_TEXT.split(c.mark)).toHaveLength(2);
  });
  it("keeps our own words plain: short, no commas, no dashes, never the word safe", () => {
    for (const w of [LESSON_RULE, ...LESSON.flatMap((c) => [c.title, c.why, c.do])]) {
      expect(w).not.toMatch(/[,—–]|\bsafe/i);
      expect(w.split(" ").length).toBeLessThan(20);
    }
  });
  it("is on Home, shut, and after START", () => {
    const page = readFileSync("src/app/page.tsx", "utf8");
    expect(page.indexOf("<ElfLesson")).toBeGreaterThan(page.indexOf("<StartButton />"));
    expect(readFileSync("src/components/ElfLesson.tsx", "utf8")).not.toMatch(/<details[^>]* open/);
  });
});
