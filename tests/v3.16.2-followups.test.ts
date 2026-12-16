import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import cases from "../data/eval-agents.json";
import { checkMessageRules, DID_NOT_CATCH, parseCommands } from "@/lib/brain";
import { elfMessages, isVerdict } from "@/lib/elf-replies";

const last = (verdict: "NOT_SURE" | "NAUGHTY") => ({ verdict, scam_type: "prize" as const });
const ask = (t: string, verdict: "NOT_SURE" | "NAUGHTY" = "NOT_SURE") => checkMessageRules(t, { last: last(verdict), country: "AU" });

// Bella on iMessage. 16 Dec: she replied "Unknown. 1" to a NOT SURE and got a NICE seal.
describe("v3.16.2 short replies after a warning", () => {
  it.each(["Unknown. 1", "unknown 1", "1 unknown", "UNKNOWN, 1 please"])("%s is NAUGHTY and writes the report", (t) => {
    for (const v of ["NOT_SURE", "NAUGHTY"] as const) {
      const r = ask(t, v);
      expect(r.verdict).toBe("NAUGHTY");
      expect(r.reply).toMatch(/NAUGHTY[\s\S]*Report Elf wrote your report/);
    }
  });

  it("splits a reply into its commands in order", () => {
    expect(parseCommands("Unknown. 1", { last: last("NOT_SURE") })).toEqual(["UNKNOWN", "REPORT"]);
    expect(parseCommands("1 and block", { last: last("NAUGHTY") })).toEqual(["REPORT", "BLOCK"]);
  });

  it("never answers NICE to a short reply after a warning", () => {
    for (const v of ["NOT_SURE", "NAUGHTY"] as const) for (const t of ["ok", "thanks", "1", "block", "known", "UNKNOWN!!", "hmm", "what now", "cool thanks", "2 3"]) expect(ask(t, v).verdict, `${t} after ${v}`).not.toBe("NICE");
    expect(ask("thanks").reply).toBe(DID_NOT_CATCH);
    expect(isVerdict(ask("thanks"))).toBe(false); // words only: no second seal
  });

  it("still checks a real new message after a warning", () => {
    expect(checkMessageRules("Running 10 min late, see you at the cafe", { last: last("NAUGHTY") }).verdict).toBe("NICE");
  });

  it("sends one seal a turn and it matches the words", () => {
    for (const r of [ask("Unknown. 1"), checkMessageRules("Can you lend me some money", { country: "AU" })]) {
      const seals = elfMessages(r).filter((b) => b.kind === "image" && /seal-/.test(b.src));
      expect(seals).toHaveLength(1);
    }
    for (const f of ["naughty", "nice", "not-sure"]) expect(existsSync(`public/art/chat/seal-${f}.png`)).toBe(true);
  });
});

describe("v3.16.2 courier and bonus tricks", () => {
  const rows = cases.items.filter((c) => c.n >= 35);
  it.each(rows)("$why", (c) => {
    const r = checkMessageRules(c.text!, { country: "AU" });
    expect(c.verdicts).toContain(r.verdict);
    if (/bonus text|real email|reward/.test(c.why)) expect(r.score!.signals.length).toBeGreaterThanOrEqual(3);
  });
});
