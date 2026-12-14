import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AGENTS, ALL_BANKS, bankNamed, bankReply, OTHER_AGENT, telHref, whichBankReply } from "../src/lib/agents";
import { checkMessageRules } from "../src/lib/brain";
import { samplesFor } from "../src/lib/samples";
import { stopSteps } from "../src/lib/stopit";

// v3.1.0 "Right Country". @elodie: "USPS $1.99 text cited Australia Post and
// Scamwatch. Bin Chicken is too Aussie."
const USPS = "USPS: your package is on hold due to an unpaid $1.99 redelivery fee. Pay now to avoid return: usps-redelivery-fee.com/pay";
const ROYAL = "Royal Mail: your parcel is awaiting delivery. Please pay the £1.45 shipping fee: royalmail-redelivery.co/pay";
const AUSPOST = "AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay";

describe("1. country agents", () => {
  it("one file per country plus other", () => {
    for (const c of ["au", "us", "uk", "other"]) expect(existsSync(`data/agents/${c}.json`)).toBe(true);
    expect(OTHER_AGENT.banks).toEqual([]);
  });
  it("every bank number and report link has the official page it was read on and a date", () => {
    for (const b of ALL_BANKS) {
      expect(b.fraud).toMatch(/\d/);
      expect(new URL(b.source).protocol).toBe("https:");
      expect(b.checked).toMatch(/^2026-12-1[34]$/);
      // The page belongs to the bank itself: its name is in the address.
      expect(new URL(b.source).hostname.replace(/[^a-z]/g, "")).toContain(b.id.replace(/[^a-z]/g, "").slice(0, 4));
    }
    for (const a of Object.values(AGENTS)) for (const p of a.report.places) expect(p).toMatchObject({ url: expect.stringMatching(/^https:/), source: expect.stringMatching(/^https:/), checked: expect.stringMatching(/^2026-/) });
  });
  it("a bank we could not confirm is left out, not guessed", () => {
    expect(AGENTS.UK.unconfirmed).toContain("Lloyds Bank");
    expect(AGENTS.US.unconfirmed).toEqual(["Bank of America", "Citi"]);
    for (const name of ["Lloyds", "Bank of America", "Citi"]) expect(ALL_BANKS.some((b) => b.name.includes(name))).toBe(false);
  });
});

describe("2. US and UK never see Australian samples", () => {
  it.each(["US", "UK"] as const)("%s sample chips name no Australian brand and each is flagged", (c) => {
    for (const s of samplesFor(c)) {
      expect(s.text).not.toMatch(/AusPost|Australia Post|Linkt|myGov/i);
      expect(checkMessageRules(s.text).verdict).not.toBe("NICE");
    }
  });
  it("the US parcel sample gets the Porch Pirate and Australia keeps the Bin Chicken", () => {
    expect(checkMessageRules(samplesFor("US")[0].text).villain?.name).toBe("Porch Pirate");
    expect(checkMessageRules(samplesFor("AU")[0].text).villain?.name).toBe("Bin Chicken");
    expect(samplesFor(undefined)).toBe(samplesFor("AU"));
  });
});

describe("3. phone numbers you can tap", () => {
  it("tel links dial the number as written", () => {
    expect(telHref("13 2221")).toBe("tel:132221");
    expect(telHref("0800 3891 652")).toBe("tel:08003891652");
    expect(telHref("+44 1226 261 010")).toBe("tel:+441226261010");
    expect(telHref("1-800-935-9935")).toBe("tel:18009359935");
  });
  it("the checklist turns numbers into links, and 7726 into a text link", () => {
    const tel = readFileSync("src/components/Tel.tsx", "utf8");
    expect(tel).toContain('"sms:7726"');
    expect(readFileSync("src/components/StopIt.tsx", "utf8")).toContain("<WithTel text={s.detail} />");
  });
  it("in iMessage the number is written plain", () => {
    const r = bankReply(ALL_BANKS.find((b) => b.id === "barclays"));
    expect(r).toContain("Call 0800 3891 652 now.");
    expect(r).not.toContain("tel:");
  });
});

describe("4. report buttons open the form itself and say when", () => {
  it("Australia: the Scamwatch form and the ReportCyber report page", () => {
    const report = stopSteps(checkMessageRules(AUSPOST)).find((s) => s.key === "report")!;
    expect(report.when).toBe("Report it today.");
    expect(report.links).toEqual([
      { label: "Start the Scamwatch form", href: "https://portal.scamwatch.gov.au/report-a-scam/" },
      { label: "Make a police report", href: "https://www.cyber.gov.au/report-and-recover/report" },
    ]);
  });
  it("US: the FTC report and 7726. UK: Report Fraud and 7726", () => {
    const us = stopSteps(checkMessageRules(USPS)).find((s) => s.key === "report")!;
    expect(us.links?.[0].href).toBe("https://reportfraud.ftc.gov/");
    expect(us.detail).toContain("7726");
    const uk = stopSteps(checkMessageRules(ROYAL)).find((s) => s.key === "report")!;
    expect(uk.links?.[0].href).toBe("https://www.reportfraud.police.uk/");
    expect(uk.detail).toContain("7726");
  });
});

describe("5 to 7. already paid: your bank's own number, or the back of your card", () => {
  const us = checkMessageRules(USPS);
  const uk = checkMessageRules(ROYAL);
  const au = checkMessageRules(AUSPOST);
  it("the web checklist offers that country's banks", () => {
    expect(stopSteps(au).find((s) => s.key === "paid")!.banks?.map((b) => b.name)).toEqual(["CommBank", "Westpac", "NAB", "ANZ"]);
    expect(stopSteps(uk).find((s) => s.key === "paid")!.banks?.map((b) => b.name)).toEqual(["Barclays", "HSBC UK", "NatWest"]);
    expect(stopSteps(us).find((s) => s.key === "paid")!.banks?.map((b) => b.name)).toEqual(["Chase", "Wells Fargo"]);
  });
  it("PAID in the chat asks which bank, by country", () => {
    expect(checkMessageRules("PAID", { last: us }).reply).toBe(whichBankReply("US"));
    expect(whichBankReply("UK")).toBe("🏦 Call your bank now. Which bank is it? Reply with its name: Barclays. HSBC UK. NatWest. Or reply OTHER.");
    expect(checkMessageRules("paid").command).toBeUndefined(); // means nothing before a warning
  });
  it("naming the bank gives its number, what to say, and the next steps", () => {
    const r = checkMessageRules("NatWest", { last: uk });
    expect(r.command).toBe("BANK");
    expect(r.reply).toContain("NatWest. Call 03457 888 444 now.");
    expect(r.reply).toContain("From overseas call +44 3457 888 444.");
    expect(r.reply).toContain("Freeze your card in the mobile app");
    expect(r.reply).toContain("reply 1 to report it and 3 to warn family");
    expect(checkMessageRules("my bank is anz", { last: au }).reply).toContain("ANZ. Call 13 22 73 now.");
  });
  it("any other bank falls back to the number on the back of the card", () => {
    const r = checkMessageRules("OTHER", { last: us });
    expect(r.reply).toContain("Call the number on the back of your card.");
    // Not confirmed on the bank's own site: no number is guessed. They get the same fallback.
    expect(checkMessageRules("Lloyds", { last: uk }).reply).toContain("Call the number on the back of your card.");
    expect(checkMessageRules("Bank of America", { last: us }).reply).not.toMatch(/\d{3}[- ]\d{3}/);
  });
  it("a long forwarded message that mentions a bank is still checked as a message", () => {
    expect(bankNamed("Chase Fraud Alert: did you attempt a $1,204.00 Zelle transfer? If not, verify your identity")).toBeUndefined();
    expect(checkMessageRules("Chase Fraud Alert: did you attempt a $1,204.00 Zelle transfer? If not, verify your identity at chase-alerts-verify.com", { last: us }).command).toBeUndefined();
  });
  it("new copy is plain words: no commas and no dashes", () => {
    for (const copy of [whichBankReply("AU"), bankReply(undefined), "Report it today."]) expect(copy).not.toMatch(/[,—–]| - /);
  });
});
