"use client";
// The safest action. straight under the verdict and above the red flags
// (v3.12.0. a tester on 16 Dec: stressed people need it first). One button
// copies a checklist to send to family.
import { useState } from "react";
import type { CheckResult } from "@/lib/brain";
import { familyChecklist } from "@/lib/checklist";
import { ReportNow } from "./ReportNow";

// Opens the How to block steps in the Stop it list below.
function showBlock() {
  const row = document.getElementById("stop-row-block");
  row?.querySelector("details")?.setAttribute("open", "");
  row?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
}

export function DoNow({ result }: { result: CheckResult }) {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
  const checklist = familyChecklist(result);
  async function copy() {
    try {
      await navigator.clipboard.writeText(checklist);
      setState("copied");
      setTimeout(() => setState("idle"), 2500);
    } catch {
      setState("blocked"); // the browser said no: show the words to copy by hand
    }
  }
  return (
    <section data-do-now aria-labelledby="do-now-heading" className="rounded-xl bg-white p-3 ring-2 ring-ink">
      <h4 id="do-now-heading" className="text-xs font-bold tracking-wider text-muted uppercase">
        Do this now
      </h4>
      <p className="mt-0.5 text-[17px] leading-snug font-bold">{result.next_step}</p>
      {result.verdict !== "NICE" && (
        // v3.14.1: what to do next in one line (a tester on 16 Dec: block or report. above the fold on a phone).
        <p data-next-line className="mt-1 text-[15px] leading-snug font-semibold">
          Then{" "}
          <button type="button" onClick={showBlock} className="font-bold underline underline-offset-2">
            block the sender
          </button>{" "}
          and report it.
        </p>
      )}
      {result.verdict !== "NICE" && <ReportNow result={result} />}
      {checklist && (
        <button type="button" data-copy-checklist onClick={copy} className="chip mt-2 min-h-11 w-full justify-center border-ink bg-gold/30 text-[14px] font-bold">
          {state === "copied" ? "Copied. Paste it in your family chat" : "Copy checklist for family"}
        </button>
      )}
      <span role="status" className="sr-only">
        {state === "copied" ? "Checklist copied" : ""}
      </span>
      {state === "blocked" && (
        <label className="mt-2 block text-[13px] font-semibold">
          Your browser blocked the copy. Hold the words to copy them.
          <textarea readOnly rows={8} value={checklist} onFocus={(e) => e.currentTarget.select()} className="mt-1 w-full rounded-lg border border-line bg-white p-2 text-[16px] font-normal" />
        </label>
      )}
    </section>
  );
}
