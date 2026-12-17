// A tester. 18 Dec: "a shareable verdict link would help people warn family members."
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "@/lib/brain";
import { allWarnings, parseWarning, warnPath } from "@/lib/share";

describe("the warning link", () => {
  const r = checkMessageRules("AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay");
  it("holds only the verdict. the kind of scam and the country", () => {
    const path = warnPath(r)!;
    expect(path).toBe("/warn/naughty.parcel-fee.au");
    expect(path).not.toMatch(/redeliver|1\.99|hold/);
    expect(parseWarning(path.slice("/warn/".length))).toEqual({ verdict: "NAUGHTY", scam_type: "parcel_fee", country: "AU" });
  });
  it("is never made for a NICE message and cannot be forged into one", () => {
    expect(warnPath(checkMessageRules("Running late. see you soon"))).toBeUndefined();
    for (const bad of ["nice.parcel-fee.au", "naughty.anything.au", "naughty.parcel-fee.zz", "naughty.parcel-fee.au.x"]) expect(parseWarning(bad)).toBeUndefined();
  });
  it("builds every warning page", () => {
    for (const w of allWarnings()) expect(parseWarning(w.slug)).toBeDefined();
  });
});
