import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { agentFor } from "@/lib/agents";
import { checkMessageRules, reportText } from "@/lib/brain";
import { SAMPLE_SCAMS } from "@/lib/samples";

// A tester on 16 Dec (written in Chinese): make reporting one button under the verdict that copies
// the summary and opens the Scamwatch form. and the quick replies run past the right edge.
const read = (p: string) => readFileSync(p, "utf8");

describe("v3.13.0 One Tap Report", () => {
  it("sits with Do this now. copies the report and opens the official form", () => {
    expect(read("src/components/DoNow.tsx")).toMatch(/result\.verdict !== "NICE" && <ReportNow/);
    const button = read("src/components/ReportNow.tsx");
    expect(button).toMatch(/href=\{place\.url\} target="_blank" rel="noopener noreferrer" onClick=\{tap\}/);
    expect(button).toMatch(/You paste it in and send it/);
    expect(button).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it("opens each country's own form and no form at all for the rest of the world", () => {
    expect(agentFor("AU").report.places[0].url).toBe("https://portal.scamwatch.gov.au/report-a-scam/");
    expect(agentFor("US").report.places[0].url).toBe("https://reportfraud.ftc.gov/");
    expect(agentFor("UK").report.places[0].url).toBe("https://www.reportfraud.police.uk/");
    expect(agentFor("OTHER").report.places).toEqual([]);
  });

  it("the report names the brand and the signs but never the scam link", () => {
    const text = reportText(checkMessageRules(SAMPLE_SCAMS[0].text, { country: "AU" }));
    expect(text).toContain("pretending to be Australia Post");
    expect(text).not.toContain("auspost-redeliver");
  });

  it("wraps the quick replies instead of hiding them past the edge", () => {
    const chat = read("src/components/ElfChat.tsx");
    expect(chat).toMatch(/className="flex flex-wrap gap-x-1 gap-y-1\.5/);
    expect(chat).not.toMatch(/overflow-x-auto/);
  });
});

// Another tester on 16 Dec: "the scan box sits far down a long page. so a sticky Check a message shortcut near the top would help".
describe("v3.13.0 Check a message shortcut", () => {
  it("sits under the theme cards and follows the scroll until the scan box is on screen", () => {
    expect(read("src/app/page.tsx")).toMatch(/<TopTabs \/>\s*<ChristmasThemes \/>\s*<CheckShortcut \/>/);
    const s = read("src/components/CheckShortcut.tsx");
    expect(s.match(/href="#scan-top"/g)).toHaveLength(2);
    expect(s).toMatch(/getElementById\("scan-top"\)/);
    expect(s).toContain('querySelector("[data-start]")'); // it waits until START has gone (v3.16.5)
    expect(read("src/app/globals.css")).toMatch(/\.check-shortcut-follow \{ position: fixed/);
  });
});
