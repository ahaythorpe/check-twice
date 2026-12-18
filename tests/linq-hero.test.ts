// Bella. 18 Dec: Linq is the hero and the helper is extra. It must be crystal clear.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("the helper leads with iMessage", () => {
  const panel = readFileSync("src/components/AskElfPanel.tsx", "utf8");
  it("names Linq and offers iMessage before anything else", () => {
    expect(panel).toContain("Powered by Linq");
    expect(panel.indexOf("data-linq-hero")).toBeLessThan(panel.indexOf("<ElfHelper"));
  });
  it("says which word to text for a step", () => {
    const helper = readFileSync("src/components/ElfHelper.tsx", "utf8");
    expect(helper).toContain("iMessage: reply {s.imessage}");
  });
  it("is not called an agent on the button", () => {
    expect(readFileSync("src/components/AskElf.tsx", "utf8")).not.toContain("Ask the Elf agent\n");
  });
});
