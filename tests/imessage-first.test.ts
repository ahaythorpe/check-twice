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

describe("a big check with the Elf button in the hero block (Bella. 19 Dec)", () => {
  it("has the START button again under the Check Twice header, with the web option under it", () => {
    const page = readFileSync("src/app/page.tsx", "utf8");
    const at = page.indexOf("data-check-with-elf");
    expect(at).toBeGreaterThan(page.indexOf("data-hero-sub"));
    expect(page.slice(at, at + 700)).toContain("<StartButton />");
    expect(page.slice(at, at + 700)).toContain('href="#scan-top" data-check-here');
  });
});

describe("the fake scam text drawer is readable (Bella. 19 Dec)", () => {
  it("is solid and not see-through", () => {
    expect(readFileSync("src/app/globals.css", "utf8")).toMatch(/\.page-drop \{ background: #12281f; color: #fff7e6;/);
  });
});
