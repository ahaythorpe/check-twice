// Bella. 20 Dec: an intro by the Elf: want some help, the Elf can guide you, you do it yourself. It builds trust.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ELF_TIP } from "@/lib/elf-hello";

describe("the offer of help next to the Elf", () => {
  it("says it plainly: guided help and the person stays in charge", () => {
    expect(ELF_TIP.title).toBe("Welcome! I am the Elf.");
    expect(ELF_TIP.body).toContain("Santa's extra helper");
    expect(ELF_TIP.body).toContain("guide you step by step");
    expect(ELF_TIP.body).toContain("You do it yourself");
    expect(`${ELF_TIP.title} ${ELF_TIP.body}`).not.toMatch(/safe|guarantee|[—–]/i);
  });
  it("shows once a visit, never inside another page, and opens the help on a tap", () => {
    const s = readFileSync("src/components/AskElf.tsx", "utf8");
    expect(s).toContain("sessionStorage.getItem(TIP_KEY)");
    expect(s).toContain("window.self !== window.top");
    expect(s).toContain("data-elf-tip");
    expect(s).toMatch(/data-elf-tip[^>]*onClick=\{\(\) => \(meet\(\), setTip\(false\), setOpen\(true\)\)\}/);
  });
  it("is a solid card", () => {
    expect(readFileSync("src/app/globals.css", "utf8")).toContain("background: #fff8ec; color: #1b1b1b; padding: 10px 14px 11px");
  });
});

describe("the Elf team card", () => {
  const g = readFileSync("src/components/RememberGrid.tsx", "utf8");
  it("is called the Elf team and shows the five agents' faces", () => {
    expect(g).toContain('title: "The Elf team"');
    expect(g).not.toContain("Elves light the tree");
    expect(g).toContain("ELF_AGENTS.map");
    expect(g).toContain("data-elf-team");
  });
});
