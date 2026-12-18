// A builder (18 Dec): "shorten the flow: one paste, one verdict". And the Linq challenge says "no app download":
// so nothing on the page asks anyone to install anything, and there is no service worker or share-sheet entry.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { shouldAutoCheck } from "@/lib/one-tap";

describe("one paste. one verdict", () => {
  it("checks a whole message pasted into an empty box and nothing smaller", () => {
    expect(shouldAutoCheck("AusPost: your parcel is on hold. Pay a fee at auspost-fee.help/pay")).toBe(true);
    expect(shouldAutoCheck("hello")).toBe(false);
    expect(shouldAutoCheck("a-very-long-single-word-with-no-spaces-at-all")).toBe(false);
    expect(shouldAutoCheck("AusPost: your parcel is on hold. Pay a fee now", "something already typed")).toBe(false);
  });
  it("is wired into the phone box and a button reads the clipboard", () => {
    expect(readFileSync("src/components/ElfChat.tsx", "utf8")).toContain("onPaste");
    const home = readFileSync("src/components/HomeCheck.tsx", "utf8");
    expect(home).toContain("data-paste-check");
    expect(home).toContain("navigator.clipboard.readText()");
  });
  it("has a guide with only the two ways that need no download", () => {
    const home = readFileSync("src/components/HomeCheck.tsx", "utf8");
    expect(home).toContain("data-check-where");
    expect(home).toContain("<b>iPhone:</b>");
    expect(home).toContain("<b>Anywhere:</b>");
  });
});

describe("no app download (the Linq challenge)", () => {
  it("has no install, no service worker and no share-sheet entry", () => {
    for (const f of ["src/app/manifest.ts", "src/app/share-target/route.ts", "public/sw.js", "src/components/RegisterSw.tsx"]) expect(existsSync(f), f).toBe(false);
    expect(readFileSync("src/app/layout.tsx", "utf8")).not.toMatch(/RegisterSw|serviceWorker/);
  });
  it("never tells anyone to install anything on the page", () => {
    for (const f of ["src/components/HomeCheck.tsx", "src/app/page.tsx", "src/components/StartButton.tsx"]) expect(readFileSync(f, "utf8"), f).not.toMatch(/\binstall\b/i);
  });
});
