"use client";
// Scam or real? Made into a test you run on your own message (Bella. 18 Dec: "make this grid
// more real and useful"): tick what yours does. watch the meter. then check with the real one.
import { useState } from "react";
import { contactFor, BRANDS, type CheckResult } from "@/lib/brain";
import { SCAM_OR_REAL } from "@/lib/scam-or-real";
import { SCAM_WORDS } from "@/lib/stopit";

export function ScamOrReal({ result }: { result: Pick<CheckResult, "scam_type" | "brand"> }) {
  const rows = SCAM_OR_REAL[result.scam_type];
  const [mine, setMine] = useState<Record<number, boolean>>({});
  const yes = Object.values(mine).filter(Boolean).length;
  const answered = Object.keys(mine).length;
  const contact = contactFor(result.brand);
  const brand = result.brand ? BRANDS[result.brand].name : undefined;
  return (
    <details data-scam-or-real className="w-full rounded-2xl bg-white p-3 ring-1 ring-[#ead9b4]">
      <summary className="min-h-11 cursor-pointer content-center text-[17px] font-bold">{result.scam_type === "none" ? "Scam or real? How to tell" : `A fake ${SCAM_WORDS[result.scam_type]} or a real one?`}</summary>
      <p className="mt-1 text-[13px] text-muted">Look at your message and answer each one.</p>
      <ol className="mt-2 flex flex-col gap-2.5">
        {rows.map(([scam, real], i) => (
          <li key={scam} className="overflow-hidden rounded-xl ring-1 ring-line">
            <p className="bg-[#fdecec] p-2.5 text-[15px] leading-snug">
              <b className="text-[#8a1620]">✕ A scam: </b>
              {scam}
            </p>
            <p className="bg-[#e6f4ea] p-2.5 text-[15px] leading-snug">
              <b className="text-[#1c5a43]">✓ The real one: </b>
              {real}
            </p>
            <div role="group" aria-label={`Does your message do this: ${scam}`} className="grid grid-cols-2 gap-px bg-line">
              {([["Mine does this", true], ["Mine does not", false]] as const).map(([label, v]) => (
                <button key={label} type="button" aria-pressed={mine[i] === v} onClick={() => setMine((m) => ({ ...m, [i]: v }))} className={`min-h-11 text-[14px] font-bold ${mine[i] === v ? (v ? "bg-[#b3202a] text-white" : "bg-[#1c5a43] text-white") : "bg-white"}`}>
                  {label}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <div role="status" className="mt-3 rounded-xl bg-[#fff1c9] p-3">
        <p className="text-[15px] font-bold">
          {answered ? `${yes} of ${rows.length} scam signs match yours` : "Your answers show here"}
        </p>
        <div aria-hidden className="mt-1 h-3 overflow-hidden rounded-full bg-white">
          <span className="block h-full bg-[#b3202a] transition-all" style={{ width: `${(yes / rows.length) * 100}%` }} />
        </div>
        {answered === rows.length && <p className="mt-1 text-[14px]">{yes ? "Treat it as a scam until you have checked with the real one." : "Still check with the real one before you pay or share anything."}</p>}
      </div>
      {contact?.url && brand && (
        <a href={contact.url} target="_blank" rel="noopener noreferrer" className="btn btn-check mt-2 w-full text-[15px] no-underline">
          Open the real {brand.replace(/^the /, "")} site ↗
        </a>
      )}
    </details>
  );
}
