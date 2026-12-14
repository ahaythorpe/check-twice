import { describe, expect, it } from "vitest";
import { checkMessageRules, UNKNOWN_LINK } from "../src/lib/brain";
import { EVAL_ITEMS } from "../src/lib/evalscore";
import { cheapEnding, reading } from "../src/lib/language";
import { lookalike } from "../src/lib/lookalike";

// Tester note, 14 Dec 2026: "A non-English scam slipped through. I pasted a
// common Japanese fake-delivery text (Sagawa Express ... with a
// sagawa-redeliver.top link) and got APPROVE: NICE with "No lookalike links
// found" ... I'd show "not sure" instead of NICE, since a wrong NICE is the costly mistake."
const SAGAWA = "佐川急便よりお荷物のお届けにあがりましたが不在の為持ち帰りました。再配達はこちら: https://sagawa-redeliver.top";

describe("a wrong NICE is the costly mistake", () => {
  it("the tester's Japanese Sagawa text is NAUGHTY and the fake site is named", () => {
    const r = checkMessageRules(SAGAWA);
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.flags[0].reason).toContain("sagawa-redeliver.top is not sagawa-exp.co.jp");
    expect(r.flags.some((f) => /cannot read/.test(f.reason))).toBe(true); // and it says it cannot read the words
    for (const f of r.flags) expect(f.source).toBeUndefined(); // no Australian, US or UK body is cited for a Japanese brand
  });
  it("none of the six non-English scams in the eval is cleared", () => {
    const world = EVAL_ITEMS.filter((m) => (m as { world?: boolean }).world);
    expect(world).toHaveLength(6);
    for (const m of world) expect([m.id, checkMessageRules(m.text).verdict === "NICE"]).toEqual([m.id, false]);
  });
  it("a message the Elf cannot read is NOT SURE by default, even with no link and no brand", () => {
    for (const t of ["お疲れ様です。今夜の夕食は7時でいいですか？", "Hola mamá, llego tarde a cenar esta noche, guárdame un plato por favor", "Привет, как дела? Позвони мне когда сможешь пожалуйста"]) {
      const r = checkMessageRules(t);
      expect([t, r.verdict]).toEqual([t, "NOT_SURE"]);
      expect(r.reasons[0]).toMatch(/cannot read|not in English/);
      expect(r.ask).toBe("Do you know who sent this?"); // one question settles it
    }
  });
  it("and if you say you know the sender it is stamped NICE", () => {
    const unsure = checkMessageRules("お疲れ様です。今夜の夕食は7時でいいですか？");
    expect(checkMessageRules("KNOWN", { last: unsure }).verdict).toBe("NICE");
  });
});

describe("links the Elf does not know", () => {
  it("a cheap ending on an unknown site is never NICE", () => {
    expect(cheapEnding("bigdeals.top")).toBe("top");
    expect(cheapEnding("taste.com.au")).toBeUndefined();
    expect(checkMessageRules("cheap shoes here bigdeals.top").verdict).toBe("NOT_SURE");
  });
  it("world couriers are in the lookalike check, and their real sites pass", () => {
    expect(lookalike("laposte-suivi.xyz")?.brand?.name).toBe("La Poste");
    expect(lookalike("correos-envio.info")?.real).toBe("correos.es");
    expect(lookalike("www.sagawa-exp.co.jp")).toBeUndefined();
    expect(checkMessageRules("Your parcel will arrive tomorrow. Track it at www.sagawa-exp.co.jp").verdict).toBe("NICE");
  });
  it("a NICE never says \"No lookalike links found\" about a link it could not judge", () => {
    const r = checkMessageRules("Check out this recipe https://www.taste.com.au/recipes/pavlova");
    expect(r.verdict).toBe("NICE"); // a friend sharing a link still is not a shrug (@conrs)
    expect(r.reasons).toContain(UNKNOWN_LINK);
    expect(r.reasons.join(" ")).not.toContain("No lookalike links found");
    expect(checkMessageRules("Running late, see you soon").reasons).toContain("No links in it.");
  });
});

describe("English stays readable: no new shrugs (@conrs)", () => {
  it.each(["lol ok c u at 7 then bring ur charger thx", "Hey mate footy tix sorted, ur shout for beers haha", "Running late, see you soon", "Happy birthday! Hope you have an amazing day, we should catch up soon.", "Mum can you send me the money for the excursion, its due today"])("%s", (t) => {
    expect(reading(t).readable).toBe(true);
    expect(checkMessageRules(t).verdict).toBe("NICE");
  });
  it("the 20 everyday messages are all still NICE", () => {
    for (const m of EVAL_ITEMS.filter((x) => (x as { everyday?: boolean }).everyday)) expect([m.id, checkMessageRules(m.text).verdict]).toEqual([m.id, "NICE"]);
  });
});
