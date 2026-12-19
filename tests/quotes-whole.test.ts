// Jay, 19 Dec: the warning should quote the dodgy part of the message, whole.
import { describe, expect, it } from "vitest";
import { buildReply, checkMessage, checkMessageRules, defang, wholeWord } from "../src/lib/brain";

describe("quotes are whole words", () => {
  it("finishes a word or amount a pattern cut short", () => {
    const text = "Can you transfer $850 for my rent today?";
    expect(wholeWord(text, "Can you transfer $8")).toBe("Can you transfer $850");
    expect(wholeWord(text, "transfer $850 for my re")).toBe("transfer $850 for my rent");
    expect(wholeWord("Pay $1,250.50 now", "Pay $1")).toBe("Pay $1,250.50");
    expect(wholeWord("暗証番号を入力してください", "暗証番号")).toBe("暗証番号");
    expect(wholeWord("go to auspost-redelivery.info/pay", "auspost-redelivery.info")).toBe("auspost-redelivery.info");
  });

  it("a Hi Mum scam quotes the amount once and whole", () => {
    const r = checkMessageRules("Hi Mum, I dropped my phone, this is my new number. Can you transfer $850 for my rent today? I'll pay you back");
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.reply).toContain('"Can you transfer $850"');
    expect(r.reply).not.toMatch(/\$8"|my re"/);
    expect(r.reply.match(/asks you for money/g)?.length).toBe(1);
  });
});

describe("the dodgy link is named, but can't be tapped", () => {
  it("defangs a link", () => expect(defang("https://auspost-redelivery.info")).toBe("auspost-redelivery[.]info"));

  it("names the fake link after the first reply, never in it", async () => {
    const text = "AusPost: Your parcel is on hold due to unpaid customs fee of $2.95. Pay within 24 hrs: auspost-redelivery.info/pay";
    const later = await checkMessage(text, { mode: "solo", noLinks: false });
    expect(later.reply).toContain("auspost-redelivery[.]info: the link imitates Australia Post");
    expect(later.reply).not.toMatch(/auspost-redelivery\.info/);
    const first = await checkMessage(text, { mode: "solo", noLinks: true });
    expect(first.reply).not.toMatch(/auspost-redelivery/);
    expect(buildReply("NAUGHTY", "parcel_fee", [], undefined, true).reply).not.toMatch(/\[\.\]/);
  });
});
