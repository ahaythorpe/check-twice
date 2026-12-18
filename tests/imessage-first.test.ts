// A builder (19 Dec): "the site felt a little over-decorated and seemed to steer me toward the web more than
// iMessage. Given Linq, the iMessage screen might deserve the focus." Linq is the challenge: iMessage comes first.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("iMessage first", () => {
  const page = readFileSync("src/app/page.tsx", "utf8");
  it("leads with the slogan and the Elf in iMessage", () => {
    expect(page).toMatch(/<h1[^>]*>Scam text\? Text the Elf\.<\/h1>/);
    expect(page).toContain("Forward any weird text to the Elf in iMessage");
  });
  it("puts the START button before the web phone, with three plain steps and the Linq line", () => {
    expect(page.indexOf("<StartButton />")).toBeLessThan(page.indexOf("<PhoneStage>"));
    expect(page.indexOf("data-imessage-steps")).toBeLessThan(page.indexOf("<PhoneStage>"));
    expect(page).toContain("powered by");
    expect(page).toContain("https://linqapp.com");
    expect(page).toContain('href="/wall"');
  });
  it("calls the web phone the version for people without an iPhone", () => {
    expect(page).toMatch(/data-no-iphone[^>]*>No iPhone\? The same Elf is here on the web:/);
  });
  it("folds the themes and the country into one small closed line", () => {
    expect(page).toMatch(/<details data-look className="look-details w-full">\s*<summary>🎨 Look and place<\/summary>/);
    expect(page).not.toMatch(/<details data-look[^>]*\bopen\b/);
  });
  it("keeps the Elf's hello off the first screen so START stays clear", () => {
    expect(readFileSync("src/components/AskElf.tsx", "utf8")).toMatch(/setGreet\(true\), 7000/);
  });
});
