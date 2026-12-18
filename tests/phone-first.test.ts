// Bella. 18 Dec: the phone replaces the paste box. the samples sit under it. the whole Elf says hello.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (f: string) => readFileSync(f, "utf8");

describe("the phone is the way in", () => {
  const page = read("src/app/page.tsx");
  it("comes after START and before the samples and result", () => {
    expect(page).not.toContain("<ScanBox");
    expect(page.indexOf("<StartButton")).toBeLessThan(page.indexOf("<ElfChat"));
    expect(page.indexOf("<ElfChat")).toBeLessThan(page.indexOf("<HomeCheck"));
  });
  it("hands its answer to the full result card", () => {
    expect(read("src/components/ElfChat.tsx")).toContain('new CustomEvent("elf:card"');
    expect(read("src/components/HomeCheck.tsx")).toContain("<VerdictCard");
    expect(read("src/components/HomeCheck.tsx")).toContain("data-sample={s.text}");
  });
  it("shows a whole Elf who says what he is for", () => {
    const elf = read("src/components/AskElf.tsx");
    expect(elf).toContain("elf-popout");
    expect(elf).toContain("{HELLO_PURPOSE}");
  });
});
