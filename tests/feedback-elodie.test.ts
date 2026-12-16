import { plainWords as pw } from "../src/lib/plain-words";
import { describe, expect, it } from "vitest";
import { checkMessageRules, countryWord } from "../src/lib/brain";
import { bibliography, brandCountry, localeCountry, phoneCountry, whereFor } from "../src/lib/country";
import { stopSteps } from "../src/lib/stopit";
import { evalSummary } from "../src/lib/evalscore";
import { parseLast } from "../src/lib/webchat";
import { SOURCES } from "../src/lib/country";

// Tester note from @elodie (Merry Shipmas feedback inbox, 13 Dec 2026 12:22): a
// USPS $1.99 text was NAUGHTY but cited Australia Post and Scamwatch, and the
// Bin Chicken joke only makes sense to Australians.
const USPS = "USPS: your package is on hold due to an unpaid $1.99 redelivery fee. Pay now to avoid return: usps-redelivery-fee.com/pay";
const AUSPOST = "AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay";
const ROYAL = "Royal Mail: your parcel is awaiting delivery. Please pay the £1.45 shipping fee: royalmail-redelivery.co/pay";
const AU_SOURCES = ["Scamwatch", "Australia Post", "ACMA", "myGov", "Services Australia"];

describe("@elodie: sources match the brand's country", () => {
  it("a USPS text cites the FTC and the USPS Inspection Service, never an Australian source", () => {
    const r = checkMessageRules(USPS);
    expect(r.verdict).toBe("NAUGHTY");
    const cited = r.flags.map((f) => f.source);
    expect(cited).toContain("USPS Inspection Service");
    expect(cited).toContain("FTC");
    for (const s of cited) expect(AU_SOURCES).not.toContain(s);
    for (const s of AU_SOURCES) expect(r.reply).not.toContain(s);
  });
  it("a Royal Mail text cites the UK's NCSC", () => {
    const r = checkMessageRules(ROYAL);
    expect(r.verdict).toBe("NAUGHTY");
    expect(new Set(r.flags.map((f) => f.source).filter(Boolean))).toEqual(new Set(["NCSC"]));
  });
  it("an AusPost text still cites Scamwatch and Australia Post", () => {
    expect(checkMessageRules(AUSPOST).flags.map((f) => f.source)).toEqual(["Scamwatch", "Australia Post", "Scamwatch"]);
  });
  it("even when the person is in Australia, a USPS text is not pinned on Australia Post", () => {
    const r = checkMessageRules(USPS, { country: "AU" });
    expect(r.country).toBe("AU");
    expect(r.flags.map((f) => f.source)).not.toContain("Australia Post");
  });
});

describe("@elodie: villains that make sense outside Australia", () => {
  it("Porch Pirate for a US parcel fee, Parcel Fox for a UK one, Bin Chicken stays for Australia", () => {
    expect(checkMessageRules(USPS).villain?.name).toBe("Porch Pirate");
    expect(checkMessageRules(ROYAL).villain?.name).toBe("Parcel Fox");
    expect(checkMessageRules(AUSPOST).villain?.name).toBe("Bin Chicken");
    expect(checkMessageRules(USPS).reply).not.toContain("Bin Chicken");
  });
  it("each country has its own bank, tax and Hi Mum villains", () => {
    expect(checkMessageRules("Chase: confirm your debit card PIN at chase-secure-verify.com").villain?.name).toBe("Card Shark");
    expect(checkMessageRules("IRS Notice: you are eligible for a $1,400 tax refund. Claim it: irs-refund-claims.com").villain?.name).toBe("Tax Weasel");
    expect(checkMessageRules("Hi Mum, I've dropped my phone, this is my new number. Can you transfer £400 for my rent today?").villain?.name).toBe("Dodgy Pigeon");
  });
});

describe("@elodie: where are you? Brand first, then what we know about you, then Australia", () => {
  it("works it out from the brand, the phone prefix or the browser", () => {
    expect(brandCountry(USPS)).toBe("US");
    expect(brandCountry(ROYAL)).toBe("UK");
    expect(brandCountry(AUSPOST)).toBe("AU");
    expect(brandCountry("Your Netflix payment failed")).toBeUndefined(); // a global brand says nothing about where you are
    expect(brandCountry("ups and downs, we nab a bargain")).toBeUndefined();
    expect([phoneCountry("+14155550100"), phoneCountry("+447700900123"), phoneCountry("+61400000000"), phoneCountry("+4915112345678")]).toEqual(["US", "UK", "AU", "OTHER"]);
    expect([localeCountry("en-US"), localeCountry("en-GB"), localeCountry("en-AU"), localeCountry("fr-FR")]).toEqual(["US", "UK", "AU", "OTHER"]);
  });
  it("the person's own pick wins, and with nothing to go on we use Australia and say we should ask", () => {
    expect(whereFor("Your account is locked", "UK", "US")).toEqual({ country: "UK", about: "UK", known: true });
    expect(whereFor("Your account is locked", undefined, "US").country).toBe("US");
    expect(whereFor("Your account is locked")).toEqual({ country: "AU", about: "AU", known: false });
    expect(checkMessageRules("Your account is locked, confirm your password").ask_country).toBe(true);
    expect(checkMessageRules(USPS).ask_country).toBeUndefined();
  });
  it("replying US, UK or AU in the chat sets it", () => {
    expect([countryWord("us"), countryWord("UK"), countryWord("Australia"), countryWord("hello")]).toEqual(["US", "UK", "AU", undefined]);
    const r = checkMessageRules("UK");
    expect(r.command).toBe("COUNTRY");
    expect(r.country).toBe("UK");
    expect(r.reply).toContain("the United Kingdom");
  });
  it("the web chat's remembered note keeps a valid country and drops a made-up one", () => {
    expect(parseLast({ verdict: "NAUGHTY", scam_type: "parcel_fee", country: "US" })?.country).toBe("US");
    expect(parseLast({ verdict: "NAUGHTY", scam_type: "parcel_fee", country: "Mars" })?.country).toBeUndefined();
  });
});

describe("@elodie and @lyx: reporting steps for where you are", () => {
  const us = checkMessageRules(USPS);
  const uk = checkMessageRules(ROYAL);
  it("Santa offers the right report", () => {
    expect(us.santa).toContain("FTC report");
    expect(uk.santa).toContain("fraud report");
    expect(checkMessageRules(AUSPOST).santa).toContain("Scamwatch report");
  });
  it("STOP IT and reply 1 name the US places, with nothing Australian", () => {
    for (const cmd of ["STOP IT", "1", "2"]) {
      const reply = checkMessageRules(cmd, { last: us }).reply;
      for (const au of ["scamwatch", "cyber.gov.au", "IDCARE", "Not in Australia"]) expect(reply).not.toContain(au);
    }
    expect(checkMessageRules("STOP IT", { last: us }).reply).toContain(pw("forward the text to 7726 (SPAM), then reportfraud.ftc.gov"));
    expect(checkMessageRules("1", { last: us }).reply).toContain("reportfraud.ftc.gov");
  });
  it("the UK gets 7726, Report Fraud and the 159 bank line", () => {
    const stop = checkMessageRules("STOP IT", { last: uk }).reply;
    expect(stop).toContain("reportfraud.police.uk");
    expect(stop).toContain("159");
  });
  it("the web checklist follows the same country", () => {
    const report = stopSteps(us).find((s) => s.key === "report")!;
    expect(report.detail).toContain("reportfraud.ftc.gov");
    expect(report.links).toEqual([{ label: "Start the FTC report", href: "https://reportfraud.ftc.gov/" }]);
    expect(stopSteps(us).find((s) => s.key === "paid")!.detail).not.toContain("IDCARE");
    expect(stopSteps(checkMessageRules(AUSPOST)).find((s) => s.key === "report")!.detail).toContain("Scamwatch");
  });
  it("a first reply still has no link in it", () => {
    expect(checkMessageRules(USPS, { noLinks: true }).reply).not.toMatch(/\.(com|gov|uk)\b/);
  });
});

describe("Nerd Elf's sources: a numbered citation for every reason, and a list underneath", () => {
  it("each sourced reason carries the page, its name and what it says", () => {
    for (const f of checkMessageRules(USPS).flags.filter((x) => x.source)) {
      expect(f.url).toMatch(/^https:\/\/(consumer\.ftc\.gov|www\.uspis\.gov)\//);
      expect(f.title).toBeTruthy();
      expect(f.says).toBeTruthy();
    }
    expect(checkMessageRules(AUSPOST).flags[0].url).toContain("scamwatch.gov.au");
  });
  it("the list cites each page once and numbers them in order", () => {
    const { cites, of } = bibliography(checkMessageRules(USPS).flags);
    expect(of).toEqual([1, 2, 1]); // since v3.5.8 "to avoid return" counts as pressure. which the FTC page backs
    expect(cites.map((c) => c.source)).toEqual(["FTC", "USPS Inspection Service"]);
    expect(bibliography(checkMessageRules("Running late, see you soon").flags).cites).toEqual([]);
  });
  it("every source in every country has a name, an https address and the date it was checked", () => {
    for (const c of ["AU", "US", "UK"] as const) for (const x of SOURCES[c]) expect(x).toMatchObject({ name: expect.any(String), url: expect.stringMatching(/^https:\/\//), checked: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) });
    for (const c of ["US", "UK"] as const) for (const x of SOURCES[c]) expect(x).toMatchObject({ title: expect.any(String), says: expect.any(String) });
  });
});

describe("@elodie: US and UK messages are in the eval", () => {
  it("at least 8 each, all correct, and no genuine message flagged", () => {
    const s = evalSummary();
    const by = Object.fromEntries(s.byCountry.map((c) => [c.country, c]));
    expect(by.US.total).toBeGreaterThanOrEqual(8);
    expect(by.UK.total).toBeGreaterThanOrEqual(8);
    expect(by.US.correct).toBe(by.US.total);
    expect(by.UK.correct).toBe(by.UK.total);
    expect(s.flagged.misses.filter((m) => m.kind === "false alarm").map((m) => m.id)).toEqual([82]); // the one genuine money request: NOT SURE by rule since v3.6.5
  });
});
