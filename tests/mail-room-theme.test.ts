// Santa's Mail Room: Bella's fifth Christmas theme (21 Dec), with elves behind the post box and the sack.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SCENES } from "@/components/CountryPill";

const read = (p: string) => readFileSync(p, "utf8");
const css = read("src/app/globals.css");

describe("the Mail Room theme", () => {
  it("is the fifth theme and the first four are still there", () => {
    expect([...SCENES]).toEqual(["snow", "globe", "beach", "world", "mail"]);
    for (const l of ["Snow", "Snow Globe", "Beach Santa", "World Santa", "Mail Room"]) expect(read("src/components/ThemeSwitcher.tsx")).toContain(`label: "${l}"`);
  });
  it("has a tall and a wide painting and a card, and survives a reload", () => {
    for (const f of ["mail-room", "mail-room-wide", "mail-room-thumb"]) expect(existsSync(`public/art/scenes/${f}.webp`)).toBe(true);
    expect(read("src/app/layout.tsx")).toContain("(snow|globe|beach|world|mail)");
  });
  it("costs nothing until it is picked", () => {
    expect(read("src/components/MailRoomLife.tsx")).toContain("if (!on) return null;");
    expect(css).toMatch(/:root\[data-scene="mail"\] \.scene-img-mail \{ --img: url/);
  });
  it("puts the elves in front of the painting (it hid them at first)", () => {
    expect(css).toMatch(/\.mail-stage \{ position: absolute; z-index: 1;/);
  });
  it("plays the elves once and holds still for Reduce Motion", () => {
    for (const k of ["mail-pop", "mail-hop", "mail-toss"]) expect(css).not.toMatch(new RegExp(`animation:[^;]*${k}[^;,]*infinite`));
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{ \.mail-elf/);
  });
});
