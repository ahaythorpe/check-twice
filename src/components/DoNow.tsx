"use client";
// The safest action. straight under the verdict and above the red flags
// (v3.12.0. a tester on 16 Dec: stressed people need it first). One button
// copies a checklist to send to family.
import { useState } from "react";
import type { CheckResult } from "@/lib/brain";
import { familyChecklist, familyNote } from "@/lib/checklist";
import { ReportNow } from "./ReportNow";
import { NowChecklist } from "./NowChecklist";
import { SITE, warnPath } from "@/lib/share";

// Opens the How to block steps in the Stop it list below.
function showBlock() {
  const row = document.getElementById("stop-row-block");
  // the steps start shut inside drop-downs that start shut: open every one on the way
  for (let box = row?.closest("details"); box; box = box.parentElement?.closest("details")) box.open = true;
  row?.querySelector("details")?.setAttribute("open", "");
  row?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
}

export function DoNow({ result }: { result: CheckResult }) {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
  const checklist = familyChecklist(result);
  const [sent, setSent] = useState<"idle" | "copied" | "blocked">("idle");
  const path = warnPath(result);
  const [shared, setShared] = useState("");
  // The phone's share sheet where there is one. else the link is copied.
  async function share() {
    const url = `${SITE}${path}`;
    try {
      if (navigator.share) return await navigator.share({ title: "Family scam warning", text: familyNote(result), url });
      await navigator.clipboard.writeText(url);
      setShared("Link copied. Paste it in your family chat.");
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setShared(`Copy this link: ${url}`);
    }
  }
  // One tap copies the short family message. no selecting by hand (@duc-34. 17 Dec).
  async function copyShort() {
    try {
      await navigator.clipboard.writeText(familyNote(result));
      setSent("copied");
      setTimeout(() => setSent("idle"), 2500);
    } catch {
      setSent("blocked");
    }
  }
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
      <p className="mt-0.5 text-[21px] leading-snug font-bold">{result.next_step}</p>
      {/* The steps as a short checklist, easy to tick off when stressed (a tester, 19 Dec). */}
      <NowChecklist result={result} />
      {/* v3.15.1: what to do next is one row. block or report (a tester on 16 Dec. above the fold on a phone). */}
      {result.verdict !== "NICE" && <ReportNow result={result} onBlock={showBlock} />}
      {checklist && (
        <div data-family-short className="mt-2 rounded-lg bg-[#fbefc9] p-2">
          {/* The family message looks like the text you will send, and tapping it copies it (Bella. 18 Dec). */}
          <p className="text-[12px] font-bold tracking-wider text-muted uppercase">Message to your family</p>
          <button type="button" data-family-bubble onClick={copyShort} aria-label="Copy this message to your family" className="msg-bubble">
            {familyNote(result)}
          </button>
          <p role="status" className="mt-1 text-right text-[12px] font-bold text-muted">
            {sent === "copied" ? "✓ Copied. Paste it in your family chat" : sent === "blocked" ? "Your browser blocked the copy. Hold the words to copy them." : "Tap the message to copy it"}
          </p>
          <button type="button" data-copy-family onClick={copyShort} className="chip mt-2 min-h-11 w-full justify-center border-ink bg-white text-[15px] font-bold">
            {sent === "copied" ? "✓ Copied. Paste it in your family chat" : "Copy family message"}
          </button>
          {path && (
            <button type="button" data-share-warning onClick={share} className="chip mt-2 min-h-11 w-full justify-center border-ink bg-white text-[15px] font-bold">
              🔗 Share a warning link
            </button>
          )}
          {shared && <p role="status" className="mt-1 text-[13px] break-words">{shared}</p>}
        </div>
      )}
      {checklist && (
        <details data-family-more className="mt-2">
          <summary className="cursor-pointer text-[14px] font-bold">A longer checklist for your family</summary>
        <button type="button" data-copy-checklist onClick={copy} className="chip mt-2 min-h-11 w-full justify-center border-ink bg-[#f6e3a6] text-[14px] font-bold">
          {state === "copied" ? "Copied. Paste it in your family chat" : "Copy checklist for family"}
        </button>
        </details>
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
