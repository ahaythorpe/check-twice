"use client";
// Three or four big steps under the verdict. Tap one to tick it off.
import { useState } from "react";
import type { CheckResult } from "@/lib/brain";
import { nowChecklist } from "@/lib/now-checklist";

export function NowChecklist({ result }: { result: Pick<CheckResult, "verdict" | "brand" | "scam_type"> }) {
  const steps = nowChecklist(result);
  const [done, setDone] = useState<string[]>([]);
  if (!steps.length) return null;
  const flip = (k: string) => setDone((d) => (d.includes(k) ? d.filter((x) => x !== k) : [...d, k]));
  return (
    <ol data-now-checklist className="mt-2 flex flex-col gap-1.5">
      {steps.map((s, i) => {
        const on = done.includes(s.key);
        return (
          <li key={s.key}>
            <button
              type="button"
              data-now-step={s.key}
              aria-pressed={on}
              onClick={() => flip(s.key)}
              className={`flex min-h-12 w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left ring-1 ring-[#d9c08a] ${on ? "bg-[#d8ecd3]" : "bg-[#fbefc9]"}`}
            >
              <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 border-ink bg-white text-[14px] font-extrabold">
                {on ? "✓" : i + 1}
              </span>
              <span className="flex flex-col">
                <span className={`text-[16px] leading-snug font-bold ${on ? "line-through decoration-2" : ""}`}>{s.title}</span>
                <span className="now-detail text-[14px] leading-snug text-ink/80">{s.detail}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
