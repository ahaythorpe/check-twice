// A tester. 18 Dec: "the actual thinking process is quite hidden and very sudden. You could maybe add like a fun little loading bar there."
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "@/lib/brain";
import { reasoning } from "@/lib/reasoning";

describe("the thinking is shown", () => {
  it("lists what was really found and how it was stamped", () => {
    const r = checkMessageRules("AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay");
    const lines = reasoning(r).map((t) => t.line);
    expect(lines[0]).toBe("Read your message");
    expect(lines.some((l) => /\(\+\d\)$/.test(l))).toBe(true);
    expect(lines.at(-1)).toBe(`${r.score!.total} points so the stamp is NAUGHTY`);
    expect(reasoning(checkMessageRules("Running late. see you soon")).map((t) => t.line)).toContain("Looked for the warning signs and found none");
  });
  it("shows a loading bar that can be skipped. in the box. the chat and the Elf agent", () => {
    const bar = readFileSync("src/components/ThinkingBar.tsx", "utf8");
    expect(bar).toContain('role="progressbar"');
    expect(bar).toContain("Show me the answer now");
    expect(readFileSync("src/components/ScanBox.tsx", "utf8")).toContain("<ThinkingBar");
    expect(readFileSync("src/components/ElfChat.tsx", "utf8")).toContain("data-thought");
    expect(readFileSync("src/components/AskElfPanel.tsx", "utf8")).toContain("<Reasoning result={r.result} />");
  });
});
