"use client";
// One tap report (v3.13.0. a tester on 16 Dec: the summary and the form were two
// steps hidden in the checklist). The tap copies the report the Elf wrote and
// opens the official form for that country. The person pastes it and sends it
// themselves: nothing is sent for them.
import { useState } from "react";
import { agentFor } from "@/lib/agents";
import { reportText, type CheckResult } from "@/lib/brain";

// Copies before the new tab takes over the screen. The old way finishes inside
// the tap. The new way is asked second and may finish late.
// Say which country's reporting line the copy is for (a tester. 17 Dec).
const WHERE = { AU: "Australia", US: "United States", UK: "United Kingdom", OTHER: "your country" } as const;

export function copyNow(text: string): Promise<boolean> {
  const box = document.createElement("textarea");
  box.value = text;
  box.setAttribute("readonly", "");
  box.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
  document.body.append(box);
  const back = document.activeElement as HTMLElement | null;
  box.focus({ preventScroll: true }); // nothing is copied from a box that is not in focus
  box.select();
  box.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    // not allowed here: try the newer way below
  }
  box.remove();
  back?.focus({ preventScroll: true });
  if (ok) return Promise.resolve(true);
  return navigator.clipboard ? navigator.clipboard.writeText(text).then(() => true, () => false) : Promise.resolve(false);
}

export function ReportNow({ result, onBlock }: { result: Pick<CheckResult, "verdict" | "scam_type" | "brand" | "signs" | "country">; onBlock: () => void }) {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
  const place = agentFor(result.country).report.places[0]; // none for the rest of the world: copy only
  const report = reportText(result);
  const tap = () => void copyNow(report).then((ok) => setState(ok ? "copied" : "blocked"));
  const look = "chip min-h-11 w-full justify-center border-ink px-2 py-1 text-center text-[14px] leading-tight font-bold whitespace-normal";
  const red = `${look} bg-[#b3202a] text-white`;
  return (
    <div data-report-now>
      <h4 className="mt-2.5 text-xs font-bold tracking-wider text-muted uppercase">What to do next</h4>
      <div data-next-line className="mt-1 grid grid-cols-2 gap-2">
        <button type="button" onClick={onBlock} className={`${look} bg-white`}>
          Block sender
        </button>
        {place ? (
          <a href={place.url} target="_blank" rel="noopener noreferrer" onClick={tap} className={`${red} no-underline`}>
            Report it
            <span className="sr-only"> to {place.name} (opens in a new tab)</span>
          </a>
        ) : (
          <button type="button" onClick={tap} className={red}>
            Copy report
          </button>
        )}
      </div>
      <p role="status" className="mt-1 text-[13px] leading-snug text-muted">
        {state === "copied" ? (
          <>
            <svg aria-hidden viewBox="0 0 24 16" className="letter-fly mr-1 inline-block h-3.5 w-5 align-[-2px]" fill="#fffaf0" stroke="currentColor" strokeWidth="1.8">
              <path d="M1.5 1.5h21v13h-21zM1.5 1.5 12 9l10.5-7.5" />
            </svg>
            <strong className="text-ink">Report copied.</strong> {place ? `Paste it into the form at ${place.name.replace(/^the /, "")} (${WHERE[result.country ?? "AU"]}).` : "Give it to your own country's fraud line and your bank."} Change the last line if you clicked or paid.
          </>
        ) : state === "blocked" ? (
          "Your browser blocked the copy. Hold the words below to copy them."
        ) : place ? (
          `Report it copies your report and opens ${place.name}. You paste it in and send it.`
        ) : (
          "The Elf wrote your report. Give it to your own country's fraud line."
        )}
      </p>
      {state === "blocked" && <textarea readOnly rows={4} value={report} aria-label="Your report" onFocus={(e) => e.currentTarget.select()} className="mt-1 w-full rounded-lg border border-line bg-white p-2 text-[16px]" />}
    </div>
  );
}
