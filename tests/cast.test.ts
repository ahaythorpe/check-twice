import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import cast from "../data/cast.json";
import { checkMessageRules, countryWord } from "../src/lib/brain";
import { localeCountry, phoneCountry } from "../src/lib/country";
import { characterArt } from "../src/lib/art";
import { hasCommaOrDash } from "../src/lib/plain-words";
import { samplesFor } from "../src/lib/samples";
import { stopSteps } from "../src/lib/stopit";
import { CASTS, castFor, villainFor } from "../src/lib/villains";

// Bella, 14 Dec: the US, UK and AU "will have their own elves and jokes for good
// versus bad Christmas themes like the Bin Chicken", plus "other for everywhere
// else in the world".
const MODES = ["AU", "US", "UK", "OTHER"] as const;
const KINDS = { parcel: "parcel_fee", bank: "code_theft", family: "family_impersonation", tax: "gov_impersonation", prize: "prize", job: "job_scam" } as const;
const SCAMS = {
  parcel: "Your parcel is on hold. Pay the $1.99 fee here: parcel-hold-pay.com",
  bank: "Your account is locked. Confirm your card PIN now at secure-account-check.com",
  family: "Hi Mum, I dropped my phone, this is my new number. Can you help me pay a bill today?",
  tax: "Tax office: you are owed a refund. Claim it at tax-refund-claims.com",
  job: "Congrats! You have been selected for a remote job paying $450/day. Reply YES on WhatsApp",
  prize: "Congratulations! You won $5,000. Claim your prize at prize-claim-now.com",
};

describe("good versus bad: a full cast for every mode", () => {
  it.each(MODES)("%s has its own Santa, its own Elf and five villains", (mode) => {
    const c = castFor(mode);
    expect(c.santa.name).toBeTruthy();
    expect(c.elf.name).toBeTruthy();
    expect(c.villains).toHaveLength(5);
    for (const kind of Object.values(KINDS)) expect([mode, kind, Boolean(villainFor(kind, mode))]).toEqual([mode, kind, true]);
  });
  it("no villain or Elf is shared between modes", () => {
    const names = MODES.flatMap((m) => [castFor(m).elf.name, ...castFor(m).villains.map((v) => v.name)]);
    expect(new Set(names).size).toBe(names.length);
    expect(castFor("AU").villains.map((v) => v.name)).toContain("Bin Chicken");
  });
  it("every villain has six excuses and every Santa six comebacks, in Plain Words", () => {
    for (const m of MODES) {
      expect(castFor(m).santa.comebacks).toHaveLength(6);
      for (const v of castFor(m).villains) expect([v.name, v.excuses?.length]).toEqual([v.name, 6]);
    }
    for (const p of cast.phrases) expect([p.text, hasCommaOrDash(p.text)]).toEqual([p.text, false]);
  });
  it.each(MODES)("%s: every kind of scam is NAUGHTY and names that mode's villain", (mode) => {
    for (const [kind, text] of Object.entries(SCAMS)) {
      const r = checkMessageRules(text, { country: mode });
      expect([mode, kind, r.verdict]).toEqual([mode, kind, "NAUGHTY"]);
      expect(castFor(mode).villains.map((v) => v.name)).toContain(r.villain?.name);
      expect(r.reply).toContain(`Classic ${r.villain!.name}`);
    }
  });
  it("the cast file is shaped like two tables so it can move to a database unchanged", () => {
    for (const c of cast.characters) expect(Object.keys(c)).toEqual(expect.arrayContaining(["slug", "country", "role", "name"]));
    for (const p of cast.phrases) expect(Object.keys(p)).toEqual(["character", "kind", "text"]);
    const slugs = new Set(cast.characters.map((c) => c.slug));
    for (const p of cast.phrases) expect(slugs.has(p.character)).toBe(true);
  });
  it("Bella's pictures: all four Santas, four Elves and Australia's five villains are in", () => {
    for (const m of MODES) {
      expect([m, Boolean(characterArt(castFor(m).santa.slug))]).toEqual([m, true]);
      expect([m, Boolean(characterArt(castFor(m).elf.slug))]).toEqual([m, true]);
    }
    for (const v of CASTS.AU.villains) expect(existsSync(`public${characterArt(v.key)}`)).toBe(true);
    const asks = readFileSync("docs/art-requests.md", "utf8");
    for (const m of ["US", "UK", "OTHER"] as const) for (const v of castFor(m).villains) if (!characterArt(v.key)) expect(asks).toContain(`public/art/chatgpt/${v.key}.png`);
  });
});

describe("Other: everywhere else in the world", () => {
  const r = checkMessageRules(SCAMS.parcel, { hint: "OTHER" });
  it("cites no one country's agency and points to your own fraud line and your bank", () => {
    expect(r.country).toBe("OTHER");
    for (const f of r.flags) expect(f.source).toBeUndefined();
    const report = stopSteps(r).find((s) => s.key === "report")!;
    expect(report.detail).toContain("your own country");
    expect(report.links ?? []).toEqual([]);
    for (const cmd of ["STOP IT", "1", "2"]) for (const local of ["scamwatch", "ftc.gov", "police.uk", "IDCARE", "7726"]) expect(checkMessageRules(cmd, { last: r }).reply).not.toContain(local);
    expect(r.santa).toContain("fraud report");
  });
  it("is chosen by a phone or browser from anywhere else, or by saying so", () => {
    expect([phoneCountry("+819012345678"), phoneCountry("+33612345678"), localeCountry("en-NZ"), localeCountry("ja-JP")]).toEqual(["OTHER", "OTHER", "OTHER", "OTHER"]);
    expect([countryWord("world"), countryWord("Canada"), countryWord("elsewhere")]).toEqual(["OTHER", "OTHER", "OTHER"]);
    expect(checkMessageRules("WORLD").country).toBe("OTHER");
    expect(localeCountry("en")).toBeUndefined(); // no region: we do not guess
  });
  it("its samples name no country's brands and are all caught", () => {
    for (const s of samplesFor("OTHER")) {
      expect(s.text).not.toMatch(/AusPost|USPS|Royal Mail|IRS|HMRC|Chase|Barclays/);
      expect(checkMessageRules(s.text, { country: "OTHER" }).verdict).not.toBe("NICE");
    }
  });
  it("a brand from Japan or France gets the Other cast, not Australia's", () => {
    expect(checkMessageRules("佐川急便よりお荷物のお届けにあがりましたが不在の為持ち帰りました。再配達はこちら: https://sagawa-redeliver.top").cast).toBe("OTHER");
  });
});
