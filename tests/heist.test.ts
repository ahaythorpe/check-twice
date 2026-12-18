// Bella. 18 Dec: no tree for a naughty message. a villain snatching a parcel or money in 3D.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "@/lib/brain";
import { heist } from "@/lib/heist";

describe("the 3D snatch", () => {
  it("takes a parcel for a parcel scam and money for a Hi Mum scam", () => {
    expect(heist(checkMessageRules("AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay")).loot).toBe("parcel");
    expect(heist(checkMessageRules("Hi Mum, I dropped my phone, this is my new number. Can you help me pay a bill today?")).loot).toBe("money");
  });
  it("replaces the tree in the Elf agent", () => {
    const panel = readFileSync("src/components/AskElfPanel.tsx", "utf8");
    expect(panel).not.toContain("<LightTree");
    expect(panel).toContain('scene="snatch"');
  });
});
