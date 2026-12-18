// Bella. 18 Dec: every video has a full screen button.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("watch full screen", () => {
  it.each(["src/app/page.tsx", "src/app/progress/page.tsx"])("follows every video in %s", (file) => {
    const page = readFileSync(file, "utf8");
    expect(page.split("<FullScreenButton />").length).toBe(page.split("</video>").length);
  });
});
