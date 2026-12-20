// Bella. 18 Dec: every video has a full screen button.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("watch full screen", () => {
  it.each(["src/app/page.tsx", "src/app/progress/page.tsx"])("follows every video in %s", (file) => {
    const page = readFileSync(file, "utf8");
    expect(page.split("<FullScreenButton />").length).toBe(page.split("</video>").length);
  });
});

// Bella. 20 Dec: in the Merry Shipmas preview the button opened the video file in a new tab.
import { canFullScreen } from "@/components/FullScreenButton";
describe("full screen where it is not allowed", () => {
  it("never opens another tab", () => {
    const src = readFileSync("src/components/FullScreenButton.tsx", "utf8");
    expect(src).not.toContain("window.open");
  });
  it("is hidden when the page may not use full screen and the video has none of its own", () => {
    expect(canFullScreen({ fullscreenEnabled: false })).toBe(false);
    expect(canFullScreen({ fullscreenEnabled: true })).toBe(true);
    expect(canFullScreen({ fullscreenEnabled: false }, { webkitEnterFullscreen: () => undefined })).toBe(true);
  });
});
