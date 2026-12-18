"use client";
// A loading bar while the Elves work. with the 3D Elf thinking and each finding as it
// is made. About three seconds. and one tap skips it.
import { reasoning } from "@/lib/reasoning";
import type { CheckResult } from "@/lib/brain";
import { Elf3D } from "./Elf3D";
import { Reasoning } from "./Reasoning";

export function ThinkingBar({ result, step, onSkip }: { result: CheckResult | null; step: number; onSkip: () => void }) {
  const all = result ? reasoning(result).length : 0;
  const done = result ? Math.min(100, Math.round(15 + (step / all) * 85)) : 10;
  return (
    <section data-thinking aria-label="The Elves are checking" className="rounded-2xl bg-[#fff1c9] p-3 ring-2 ring-gold">
      <div className="flex flex-col items-center gap-1 text-center">
        <span data-thinking-elf className="thinking-elf">
          <Elf3D size={210} mood="thinking" />
        </span>
        <p className="display text-[22px] font-bold">The Elves are on it</p>
        <div role="progressbar" aria-label="Checking" aria-valuemin={0} aria-valuemax={100} aria-valuenow={done} className="h-5 w-full overflow-hidden rounded-full border-2 border-[#1b1b1b] bg-white">
          <span className="thinking-fill block h-full" style={{ width: `${done}%` }} />
        </div>
        <button type="button" onClick={onSkip} className="min-h-9 text-[14px] font-bold underline underline-offset-2">
          Show me the answer now
        </button>
      </div>
      {result && (
        <div className="mt-2">
          <Reasoning result={result} upTo={step} />
        </div>
      )}
    </section>
  );
}
