"use client";
// A message the Elf cannot read well (@rafatsayed180. 17 Dec: "a Translate and check button would help families like mine").
// One tap copies it and opens Google Translate. The page sends nothing: the person pastes it there themselves.
import { useState } from "react";
import { reading } from "@/lib/language";
import { copyNow } from "./ReportNow";

export const TRANSLATOR = "https://translate.google.com/?sl=auto&tl=en&op=translate"; // never the message in the address

export function TranslateHelp({ message }: { message?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
  if (!message || reading(message).readable) return null;
  return (
    <div data-translate className="rounded-xl bg-white p-3 ring-2 ring-ink">
      <a href={TRANSLATOR} target="_blank" rel="noopener noreferrer" className="chip min-h-11 w-full justify-center border-ink bg-[#f6e3a6] text-[15px] font-bold no-underline" onClick={() => void copyNow(message).then((ok) => setState(ok ? "copied" : "blocked"))}>
        🌏 Copy and open translator
        <span className="sr-only"> (opens Google Translate in a new tab)</span>
      </a>
      <p role="status" className="mt-1 text-[13px] leading-snug text-muted">
        {state === "copied" ? "Copied. Paste it into Google Translate. Then paste the English back here and check it." : state === "blocked" ? "Your browser blocked the copy. Copy the message yourself and paste it into the translator." : "Paste it there then bring the English back here. Google sees what you paste."}
      </p>
    </div>
  );
}
