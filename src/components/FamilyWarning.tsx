"use client";
// The last step: the Elf has written the family warning. Change the words if
// you like. then copy it or share it. It never holds the scam's link.
import { useState } from "react";
import type { CheckResult } from "@/lib/brain";
import { familyChecklist, familyNote } from "@/lib/checklist";

export function FamilyWarning({ result }: { result: Pick<CheckResult, "verdict" | "scam_type" | "brand" | "country" | "next_step" | "score" | "villain"> }) {
  const [text, setText] = useState(() => familyNote(result));
  const [said, setSaid] = useState("");
  const copy = async (what: string, words: string) => {
    try {
      await navigator.clipboard.writeText(words);
      setSaid(`${what} copied. Paste it in your family chat.`);
    } catch {
      setSaid("Your browser blocked the copy. Hold the words above to copy them.");
    }
  };
  const share = async () => {
    if (!navigator.share) return copy("Warning", text);
    try {
      await navigator.share({ text });
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") await copy("Warning", text); // closing the share sheet is not a failure
    }
  };
  const look = "chip min-h-11 border-ink bg-white text-[14px] font-bold";
  return (
    <div data-family-warning className="mt-2 flex flex-col gap-2">
      <label className="text-[13px] font-semibold">
        Change the words if you like
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} maxLength={600} className="mt-1 w-full rounded-lg border border-[#d9c08a] bg-white p-2 text-[16px] leading-snug font-normal" />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={look} onClick={() => copy("Warning", text)}>
          Copy
        </button>
        <button type="button" className={look} onClick={share}>
          Share
        </button>
        <button type="button" className={look} onClick={() => copy("Checklist", familyChecklist(result))}>
          Copy full checklist
        </button>
      </div>
      <p role="status" className="text-[13px] font-semibold">
        {said}
      </p>
    </div>
  );
}
