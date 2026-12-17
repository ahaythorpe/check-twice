import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("adds official source pages only after the first reply", () => {
  const handle = readFileSync("src/lib/handle.ts", "utf8");
  expect(handle).toMatch(/!noLinks && result\.verdict !== "NICE"\) \{[\s\S]*?See for yourself/);
});
