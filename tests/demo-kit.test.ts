// The demo plan (18 Dec): open on a real phone with no title card, and use "Scam text? Text the Elf." not the
// old slogan that sat too close to another product's tagline.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("the demo plan", () => {
  const v = JSON.parse(readFileSync("video/edit/videos.json", "utf8"));
  it("opens on the phone, with no title card and no villain parade", () => {
    // d-forward waits for a real iPhone clip. Until it exists the demo opens on d-open (Bella. 20 Dec: it began half way in).
    expect(v.cuts.demo60[0]).toBe(existsSync("video/clips/d-forward.mp4") ? "d-forward" : "d-open");
    expect(v.cuts.demo60).not.toContain("d-title");
    expect(v.cuts.demo60).not.toContain("d-caught");
    expect(v.scenes["d-forward"].media.src).toBe("video/clips/d-forward.mp4");
  });
  it("never lists a scene whose clip is missing, so it never starts half way in", () => {
    for (const id of v.cuts.demo60) {
      const src = v.scenes[id].media?.src;
      // clips are not kept in git: the ones recorded by script are checked on this machine only when present
      if (src && existsSync("video/clips")) expect(existsSync(src), `${id} needs ${src}`).toBe(true);
    }
  });
  it("ends on the slogan with the number to text", () => {
    const end = v.scenes["d-end"];
    expect(end.caption).toBe("Scam text? Text the Elf.");
    expect(end.sub).toContain("+1 650 531 9005");
  });
  it("uses the new slogan and not the old one anywhere people see it", () => {
    for (const f of ["src/app/page.tsx", "src/app/layout.tsx", "src/lib/guide.ts", "README.md"]) expect(readFileSync(f, "utf8"), f).not.toMatch(/Don(&apos;|')t click it/);
    expect(readFileSync("src/app/page.tsx", "utf8")).toContain("Scam text? Text the Elf.");
    expect(JSON.stringify(v)).not.toContain("Don't click it");
  });
  it("has a recording kit and a draft thumbnail", () => {
    expect(existsSync("docs/DEMO-RECORDING.md")).toBe(true);
    expect(readFileSync("docs/DEMO-RECORDING.md", "utf8")).toContain("video/clips/d-forward.mp4");
    expect(existsSync("video/thumbnail/youtube-thumbnail.jpg")).toBe(true);
  });
});
