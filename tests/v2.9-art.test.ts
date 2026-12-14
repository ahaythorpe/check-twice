import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import files from "../src/lib/art-files.json";
import { CHARACTERS, characterArt, gifOnce, gifStill, sealOnce, sealStill, webGif } from "../src/lib/art";

// "Use My Art". Jay, 14 Dec 2026: "the UI is not using my generated images".
const read = (f: string) => readFileSync(f, "utf8");
const walk = (dir: string): string[] => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));

describe("play once: the seal and Elf GIFs never stamp twice", () => {
  const NAMES = ["seal-naughty", "seal-nice", "seal-not-sure", "seal-caught-one", "elf-stamp"];
  it.each(NAMES)("%s has a play-once copy with no loop block and a still of its last frame", (name) => {
    const once = readFileSync(`public${gifOnce(name)}`).toString("latin1");
    expect(once.includes("NETSCAPE2.0")).toBe(false); // no loop block: a browser plays it once
    expect(readFileSync(`public/art/gif/${name}.gif`).toString("latin1").includes("NETSCAPE2.0")).toBe(true);
    expect(existsSync(`public${gifStill(name)}`)).toBe(true);
  });
  it("the page uses the once copy, and the still for reduced motion", () => {
    expect(sealOnce("NAUGHTY")).toBe("/art/gif/seal-naughty-once.gif");
    expect(sealStill("NOT_SURE")).toBe("/art/gif/seal-not-sure-still.png");
    expect(webGif("/art/gif/seal-nice.gif", false)).toBe("/art/gif/seal-nice-once.gif");
    expect(webGif("/art/gif/seal-nice.gif", true)).toBe("/art/gif/seal-nice-still.png");
    const stamp = read("src/components/SealStamp.tsx");
    expect(stamp).toContain("sealOnce(verdict)");
    expect(stamp).toMatch(/if \(reduce\) \{[\s\S]*sealStill\(verdict\)/);
    expect(read("src/components/ScanBox.tsx")).toContain('gifOnce("elf-stamp")');
  });
});

describe("motion notes: moments 1, 4 and 5 use the documented timings", () => {
  it("moment 4: 40 px fall from 120 ms, impact at 300 ms, squash 1.18 by 0.82, 0.72 s in all", () => {
    const s = read("src/components/SealStamp.tsx");
    expect(s).toContain("const DROP_S = 0.3;");
    expect(s).toContain("const TOTAL_S = 0.72;");
    expect(s).toContain("initial={{ y: -40 }}");
    expect(s).toContain("scaleX: [1, 1, 1.18, 0.96, 1]");
    expect(s).toContain("[0.55, 0, 1, 0.45]"); // drop easing
    expect(read("src/components/VerdictCard.tsx")).toContain("y: [0, 3, 0]"); // 3 px thud
  });
  it("moment 5: slide 450 ms from +120% and 12 degrees, CAUGHT stamp at 600 ms tilted -14 degrees, 2 px jolt", () => {
    const s = read("src/components/VillainCaught.tsx");
    expect(s).toContain('x: "120%", rotate: 12');
    expect(s).toContain("duration: 0.45, ease: OUT_SOFT");
    expect(s).toContain("CHAIN_DELAY_S + 0.6");
    expect(s).toContain("-rotate-[14deg]");
    expect(s).toContain('gifOnce("seal-caught-one")');
    expect(s).toContain('gifStill("seal-caught-one")');
  });
  it("moment 1: the Elf peeks from translate(60%, 60%) rotate(-12deg), 1.3 s, 200 ms after paint, and has no idle loop", () => {
    const css = read("src/app/globals.css");
    expect(css).toContain("animation: elf-peek 1.3s linear 0.2s both;");
    expect(css).toContain("translate(60%, 60%) rotate(-12deg)");
    expect(css).not.toMatch(/elf-breathe [\d.]+s[^;]*infinite/);
  });
});

describe("art: every picture the app asks for exists, and missing characters get a placeholder", () => {
  it("the manifest matches the files in public/art", () => {
    const onDisk = walk("public/art").filter((f) => /\.(png|webp|gif|jpe?g|svg)$/i.test(f)).map((f) => "/" + f.replace(/^public\//, "")).sort();
    expect(files).toEqual(onDisk);
  });
  it("no source file points at a picture that is not there", () => {
    const sources = [...walk("src/components"), ...walk("src/app"), ...walk("src/lib")].filter((f) => /\.(tsx?|css)$/.test(f));
    for (const f of sources) for (const m of read(f).matchAll(/["'(`](\/art\/[\w./-]+\.(?:png|webp|gif|jpg))/g)) expect([f, m[1], existsSync(`public${m[1]}`)]).toEqual([f, m[1], true]);
  });
  it("a character with no picture shows the Art coming card, never an emoji", () => {
    const card = read("src/components/CharacterArt.tsx");
    expect(card).toContain("Art coming.");
    expect(card).toContain("dashed #F2C14E");
    for (const slug of Object.keys(CHARACTERS)) {
      const src = characterArt(slug);
      if (src) expect(existsSync(`public${src}`)).toBe(true);
    }
    for (const f of ["ChatPreview", "StopIt", "OneTap", "VerdictCard", "VillainCaught", "ElfChat"]) expect(read(`src/components/${f}.tsx`)).not.toMatch(/[🧝🎅🤔🤓]/u);
  });
  it("every missing character has a ready to paste prompt with its file name", () => {
    const asks = read("docs/art-requests.md");
    for (const slug of Object.keys(CHARACTERS)) if (!characterArt(slug)) expect(asks).toContain(`public/art/chatgpt/${slug}.png`);
    expect(existsSync("docs/design/elf-peek.png")).toBe(true);
  });
});
