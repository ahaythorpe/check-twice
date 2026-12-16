import { describe, expect, it } from "vitest";
import { checkMessageRules, UNREAD_RISK } from "@/lib/brain";
import { EVAL_ITEMS } from "@/lib/evalscore";
import { plainWords } from "@/lib/plain-words";

// A tester on 17 Dec: "+2pts for 'Chinese, I read English best' punishes language itself".
const SCAM = "【快递通知】您的包裹已被扣留，请支付2元处理费：kuaidi-pay.example.com";
const REAL = ["您的包裹已送达菜鸟驿站，请凭取件码 3-2-1234 领取。", "您好，您的预约已确认：12月20日上午10点，请带上医保卡。", "妈妈，我今晚七点到家，一起吃饭吧"];

describe("v3.16.8 a language is never a warning sign", () => {
  it("the Chinese parcel scam is NAUGHTY on its own signs", () => {
    const r = checkMessageRules(SCAM, { country: "AU" });
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.score!.total).toBeGreaterThanOrEqual(5);
    expect(JSON.stringify([r.score, r.flags])).not.toMatch(/English/);
  });

  it.each(REAL)("a real notice gets no points and no blame: %s", (t) => {
    const r = checkMessageRules(t, { country: "AU" });
    expect(r.verdict).toBe("NOT_SURE"); // never NICE: the Elf can not read it well enough to clear it
    expect(r.score).toBeUndefined();
    expect(r.risk).toBe(UNREAD_RISK);
    expect(r.reply).toContain(plainWords(UNREAD_RISK));
    expect(r.reply).not.toMatch(/Medium risk|1 warning sign|Warning signs:/);
    expect(r.change).toMatch(/Paste it in English/);
  });

  it("no scam in another language is cleared or loses its NAUGHTY for the wrong reason", () => {
    for (const m of EVAL_ITEMS.filter((x) => (x as { world?: boolean }).world)) {
      const r = checkMessageRules(m.text);
      expect(r.verdict, m.text).toBe("NAUGHTY");
      expect(JSON.stringify(r.score)).not.toMatch(/English best/);
    }
  });
});
