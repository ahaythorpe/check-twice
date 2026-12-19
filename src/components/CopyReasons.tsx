"use client";
// One tap copies the verdict and its reasons, ready to send to family.
import { useState } from "react";

export function CopyReasons({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      data-copy-reasons
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 2500);
        } catch {
          /* clipboard blocked: the reasons are on screen to read out */
        }
      }}
      className="min-h-11 self-start rounded-full bg-[#f6e3a6] px-4 py-2 text-[14px] font-bold text-ink ring-1 ring-[#d9c08a]"
    >
      {done ? "Copied. Paste it to your family" : "📋 Copy the reasons for my family"}
    </button>
  );
}
