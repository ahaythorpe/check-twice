// The joke bank (v3.75.0 Rascal Reactions). One test covers every funny line in the app.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import bank from "../data/jokes.json";
import { CHARACTERS } from "@/lib/art";
import { checkingLines, exitFor, isChristmas, jokesFor, partingFor, tipFor } from "@/lib/tour-guide";
import { CASTS } from "@/lib/villains";

const lines = [...Object.values(bank.characters).flat(), ...Object.values(bank.exits), ...Object.values(bank.parting), ...bank.checking, ...Object.values(bank.tips), bank.warm, bank.bonus, bank.christmas];
const read = (p: string) => readFileSync(p, "utf8");

describe("the joke bank", () => {
  it.each(lines)("keeps the copy rule: %s", (l) => {
    expect(l).not.toMatch(/[,\u2013\u2014-]/);
    expect(l).not.toMatch(/\bsafe/i);
    expect(l).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(l.length).toBeLessThan(115);
  });
  it("has a joke for every villain in every country and only real characters", () => {
    for (const c of Object.values(CASTS)) for (const v of c.villains) expect([v.key, jokesFor(v.key).length > 0]).toEqual([v.key, true]);
    for (const k of Object.keys(bank.characters)) expect(Object.keys(CHARACTERS)).toContain(k);
  });
  it("kept every Local Rascals line and never repeats one", () => {
    for (const l of ["Oi mate. I dig through bins for a living and even I would not tap that link.", "Put down the eggnog. Ask the Elf before you tap.", "Mind the gap between that link and the real website.", "In every language hurry up and pay means slow down."]) expect(lines).toContain(l);
    expect(new Set(lines).size).toBe(lines.length);
  });
  it("gives every villain a plain tip for people who want no jokes", () => {
    for (const c of Object.values(CASTS)) for (const v of c.villains) expect(tipFor(v.key).length).toBeGreaterThan(10);
    expect(tipFor("card-shark")).toContain("PIN");
  });
  it("gives every villain an exit line that never says what is in the message", () => {
    for (const c of Object.values(CASTS)) for (const v of c.villains) expect([v.key, exitFor(v.key).length > 5]).toEqual([v.key, true]);
    for (const c of Object.values(CASTS)) for (const v of c.villains) expect([v.key, partingFor(v.key).length > 5]).toEqual([v.key, true]);
    for (const l of [...Object.values(bank.exits), ...Object.values(bank.parting)]) expect(l).not.toMatch(/no (link|scam|fee|money|code)|real message|trust it/i);
  });
  it("names the local rascal in the checking line", () => {
    expect(checkingLines("Parcel Fox")).toContain("Parcel Fox is sniffing the URL. Please hold.");
  });
});

describe("Christmas days", () => {
  it("is 24 and 25 Dec on the person's own clock", () => {
    expect([23, 24, 25, 26].map((d) => isChristmas(new Date(2026, 11, d, 9)))).toEqual([false, true, true, false]);
    expect(isChristmas(new Date(2026, 10, 25))).toBe(false);
  });
});

describe("no joke for someone who tapped or paid", () => {
  it("is told by the plan questions and by PAID in either chat", () => {
    expect(read("src/components/ElfPlan.tsx")).toContain("if (yes) noteHurt();");
    for (const f of ["ElfChat", "AskElfPanel"]) expect(read(`src/components/${f}.tsx`)).toMatch(/"PAID"[^\n]*noteHurt\(\)/);
    expect(read("src/components/VerdictCard.tsx")).toContain('mood === "jokes" && <VillainCaught');
  });
});

describe("motion rules", () => {
  it("nothing loops", () => {
    const css = read("src/app/globals.css");
    for (const c of ["tour-hop", "tour-spin", "gag-line"]) expect(css.match(new RegExp(`\\.${c} \\{[^}]*\\}`))![0]).not.toContain("infinite");
    expect(read("src/components/RascalSays.tsx")).not.toMatch(/repeat:/);
  });
});

describe("the record is honest", () => {
  it("labels this version as my own idea and not as tester feedback", () => {
    expect(read("src/app/progress/page.tsx")).toContain('v.idea ? "My own idea"');
  });
});
