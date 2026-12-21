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
    expect(r.reasons.join(" ")).toMatch(/Japanese|cannot read/); // and it says what language it is
    for (const f of r.flags) expect(f.source).toBeUndefined(); // no Australian, US or UK body is cited for a Japanese brand
  });
  it("none of the sixteen non-English scams in the eval is cleared", () => {
    const world = EVAL_ITEMS.filter((m) => (m as { world?: boolean }).world);
    expect(world).toHaveLength(16);
    for (const m of world) expect([m.id, checkMessageRules(m.text).verdict === "NICE"]).toEqual([m.id, false]);
  });
  it("a message the Elf cannot read is NOT SURE by default, even with no link and no brand", () => {
    for (const t of ["お疲れ様です。今夜の夕食は7時でいいですか？", "Hola mamá, llego tarde a cenar esta noche, guárdame un plato por favor", "Привет, как дела? Позвони мне когда сможешь пожалуйста"]) {
      const r = checkMessageRules(t);
      expect([t, r.verdict]).toEqual([t, "NOT_SURE"]);
      expect(r.reasons[0]).toMatch(/I read English best|cannot read|not in English/);
      expect(r.ask).toBe("Do you know who sent this?"); // one question settles it
    }
  });
  it("and if you say you know the sender it stays NOT SURE, because knowing them does not help the Elf read it", () => {
    const unsure = checkMessageRules("お疲れ様です。今夜の夕食は7時でいいですか？");
    expect(checkMessageRules("KNOWN", { last: unsure }).verdict).toBe("NOT_SURE"); // 21 Dec: it used to flip to NICE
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
    expect(lookalike("correos-envio.info", "Pague 1,99 EUR")?.real).toBe("correos.es");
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
  it.each(["lol ok c u at 7 then bring ur charger thx", "Hey mate footy tix sorted, ur shout for beers haha", "Running late, see you soon", "Happy birthday! Hope you have an amazing day, we should catch up soon."])("%s", (t) => {
    expect(reading(t).readable).toBe(true);
    expect(checkMessageRules(t).verdict).toBe("NICE");
  });
  it("the 20 everyday messages are all still NICE", () => {
    for (const m of EVAL_ITEMS.filter((x) => (x as { everyday?: boolean }).everyday)) expect([m.id, checkMessageRules(m.text).verdict]).toEqual([m.id, (x(m)) ? "NOT_SURE" : "NICE"]);
  });
  it("a money request with no amount is readable and NOT SURE. never NICE and never NAUGHTY (v3.6.5)", () => {
    const t = "Mum can you send me the money for the excursion, its due today";
    expect(reading(t).readable).toBe(true);
    expect(checkMessageRules(t).verdict).toBe("NOT_SURE");
  });
});
function x(m: unknown): boolean {
  return Boolean((m as { money_ask?: boolean }).money_ask);
}

// v3.2.2 "Language Elf". Bella, 14 Dec: "what if other messages come in other
// languages ... needs some sort of agent to identify them and say nice or
// naughty or at least not sure to all future messages like this".
import { LANGUAGES_READ, worldSigns } from "../src/lib/language";

describe("Language Elf: names the language and spots the same tricks in it", () => {
  it.each([
    ["Japanese", "【重要】お客様の口座が凍結されました。本人確認のため暗証番号を入力してください: secure-bank-jp.com", "暗証番号"],
    ["Spanish", "Su cuenta ha sido bloqueada. Verifique su contraseña aquí para evitar la suspensión: mi-banco-seguro.com", "contraseña"],
    ["French", "Votre compte est suspendu. Confirmez votre mot de passe immédiatement: service-client-securise.fr", "mot de passe"],
    ["Italian", "Il tuo conto è stato bloccato. Conferma la tua password qui: banca-sicura.it", "password"],
    ["Portuguese", "Sua conta foi bloqueada. Confirme sua senha aqui: banco-seguro.com.br", "senha"],
    ["Russian", "Ваш счет заблокирован. Подтвердите пароль по ссылке: bank-secure.ru", "пароль"],
  ])("%s: a password request is NAUGHTY and quotes the word", (language, text, word) => {
    expect(reading(text).language).toBe(language);
    const r = checkMessageRules(text);
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.flags[0]).toMatchObject({ quote: word });
    expect(r.flags[0].reason).toContain(`(in ${language})`);
  });
  it.each([
    ["Korean", "고객님의 택배가 주소 불명으로 반송되었습니다. 요금 결제 후 재배송: parcel-kr-pay.com"],
    ["Chinese", "您的包裹因地址不详无法派送，请支付2元费用: express-pay.cc"],
    ["German", "Ihr Paket konnte nicht zugestellt werden. Bitte zahlen Sie die Gebühr hier: paket-service24.de"],
    ["Dutch", "Uw pakket kon niet worden bezorgd. Betaal de kosten hier: pakket-volgen.nl"],
  ])("%s: a parcel to pay for through an unknown link is NAUGHTY", (language, text) => {
    expect(reading(text).language).toBe(language);
    expect(checkMessageRules(text).verdict).toBe("NAUGHTY");
    expect(worldSigns(text, language).parcel).toBeTruthy();
  });
  it.each([
    ["Japanese", "お疲れ様です。今夜の夕食は7時でいいですか？"],
    ["Korean", "안녕하세요 엄마, 오늘 저녁 몇 시에 먹어요?"],
    ["Spanish", "Hola mamá, llego tarde a cenar esta noche, guárdame un plato por favor"],
    ["French", "Coucou maman, je suis en retard pour le dîner ce soir, garde-moi une assiette"],
    ["Arabic", "مرحبا أمي، سأتأخر على العشاء الليلة"],
    ["Indonesian", "Halo Budi, besok kita makan siang jam 12 ya. Nanti aku kabari lagi kalau ada perubahan."],
  ])("%s: a harmless message is NOT SURE, named, and asks one question. Never NICE", (language, text) => {
    const r = checkMessageRules(text);
    expect(r.verdict).toBe("NOT_SURE");
    expect(r.reasons[0]).toBe(`This looks like ${language}. I read English best so I cannot clear it.`);
    expect(r.ask).toBe("Do you know who sent this?");
    // Knowing the sender does not help the Elf read it: still NOT SURE (21 Dec: Yes flipped an unreadable message to NICE).
    const known = checkMessageRules("KNOWN", { last: r });
    expect(r.unread).toBe(true);
    expect(known.verdict).toBe("NOT_SURE");
    expect(known.reply).toMatch(/Still NOT SURE/);
  });
  it("reads twelve languages and never clears any other on its own", () => {
    expect(LANGUAGES_READ).toHaveLength(12); // ten proven in the test set. plus Persian or Dari (@rafatsayed180) and Indonesian (21 Dec: it was called Italian)
    const unknown = checkMessageRules("สวัสดีครับ วันนี้กินข้าวเย็นกี่โมงดี"); // Thai: named but not one of the ten
    expect(unknown.verdict).toBe("NOT_SURE");
    expect(unknown.reasons[0]).toContain("Thai");
  });
  it("English is untouched", () => {
    expect(reading("Running late, see you soon mate").readable).toBe(true);
    expect(worldSigns("Your account password", undefined)).toEqual({});
  });
});
