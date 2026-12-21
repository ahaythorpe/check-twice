import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { agentTrace, CHECKED_BY, ELF_AGENTS, traceLine } from "@/lib/agent-trace";
import { checkMessageRules } from "@/lib/brain";
import { handleInbound } from "@/lib/handle";
import { SAMPLE_SCAMS } from "@/lib/samples";

const read = (p: string) => readFileSync(p, "utf8");

describe("v3.16.3 Ask the Elf", () => {
  it("is on every page with its label and posts to the same brain", () => {
    expect(read("src/app/layout.tsx")).toMatch(/<AskElf sms=\{SMS_LINK\} \/>/);
    expect(read("src/components/AskElf.tsx")).toContain('aria-label="Step by step help from the Elf"');
    const panel = read("src/components/AskElfPanel.tsx");
    expect(panel).toContain('askBrain(');
    expect(panel).toContain("showModal()");
    expect(panel).toContain("Step by step help");
  });

  it("names five agents in plain words", () => {
    expect(ELF_AGENTS.map((a) => a.name)).toEqual(["Front Door", "Detective Elf", "Country Elf", "Guide Elf", "Scribe Elf"]);
    for (const a of ELF_AGENTS) expect(`${a.name} ${a.does}`).not.toMatch(/[,—]|\bsafe\b/);
  });

  it("the trace uses the real result", () => {
    const r = checkMessageRules(SAMPLE_SCAMS[0].text, { country: "AU" });
    const n = r.score!.signals.length;
    expect(traceLine(r)).toEqual(["Front Door read it", `Detective found ${n} signs`, "Country picked Australia", "Guide wrote your steps", "Scribe sent"]);
    expect(agentTrace(checkMessageRules("See you at 6 for dinner")).find((s) => s.id === "detective")!.did).toBe("found no signs");
    for (const f of ["VerdictCard", "ElfChat", "AskElfPanel"]) expect(read(`src/components/${f}.tsx`)).toContain("<AgentTrace result=");
  });

  it("iMessage ends the verdict with one short line", async () => {
    const sent: string[] = [];
    const send = async (_c: string, t: string) => (sent.push(t), { ok: true, status: 200 });
    await handleInbound({ eventId: "t1", chatId: "c", sender: "+61400000077", text: SAMPLE_SCAMS[0].text, isGroup: false }, send, undefined, async () => {});
    expect(sent.filter((t) => t.endsWith(CHECKED_BY))).toHaveLength(1); // at the end of the clues, once
  });

  it("is still for Reduce Motion", () => {
    expect(read("src/app/globals.css")).toMatch(/prefers-reduced-motion: reduce\) \{ \.ask-elf, \.agent-dot \{ transition: none; \} \.ask-elf-face \{ animation: none; \}/);
  });
});
