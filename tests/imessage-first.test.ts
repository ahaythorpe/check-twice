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
  it("has the theme cards and the country open under the tabs. with no Look and place button (Bella. 20 Dec)", () => {
    expect(page).not.toContain("Look and place");
    expect(page).toContain("<ChristmasThemes />");
    expect(page).toContain("<ThemeSwitcher />");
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

describe("a tighter page and solid buttons (Bella. 19 Dec)", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  it("has short gaps where there were two screens of blank scene", () => {
    expect(css).toMatch(/\.scene-gap, \.scene-gap-sm, \.scene-gap-tall \{ height: 40px; \}/);
    expect(readFileSync("src/app/page.tsx", "utf8")).toContain("h-[clamp(24px,5svh,48px)]");
  });
  it("has the sleigh and the mail room side by side on Home and no chip row (Bella. 20 Dec: back where they were)", () => {
    const page = readFileSync("src/app/page.tsx", "utf8");
    expect(page).not.toContain("data-jump");
    for (const id of ['id="demo"', 'id="sleigh"', 'id="mail"']) expect(page).toContain(id);
    expect(page).toMatch(/data-explore className="grid [^"]*sm:grid-cols-2"/);
    expect(page.indexOf("data-explore")).toBeGreaterThan(page.indexOf("<HomeCheck"));
  });
  it("has no see-through buttons or chips", () => {
    for (const f of ["src/app/page.tsx", "src/app/progress/page.tsx", "src/app/trust/page.tsx", "src/components/DoNow.tsx", "src/components/ElfPlan.tsx", "src/components/DemoGallery.tsx"]) expect(readFileSync(f, "utf8"), f).not.toMatch(/bg-gold\/\d+|bg-\[var\(--panel\)\]/);
    expect(css).toContain(".theme-chip { background: #0e3a2b; }");
  });
});

describe("no screen-high gap in the Christmas view (Bella. 19 Dec)", () => {
  it("keeps the window onto the scene short", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    expect(css).toContain(':root[data-fun="1"] [data-scene-window]:not([data-scene-window="above"]) { height: 56px; }');
    expect(css.lastIndexOf("{ height: 92svh; }")).toBeLessThan(css.lastIndexOf('{ height: 56px; }'));
  });
});
