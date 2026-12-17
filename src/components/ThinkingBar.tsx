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
      <div className="flex items-center gap-3">
        <span className="thinking-elf shrink-0">
          <Elf3D size={88} mood="thinking" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="display text-[17px] font-bold">The Elves are on it</p>
          <div role="progressbar" aria-label="Checking" aria-valuemin={0} aria-valuemax={100} aria-valuenow={done} className="mt-1.5 h-4 overflow-hidden rounded-full border-2 border-[#1b1b1b] bg-white">
            <span className="thinking-fill block h-full" style={{ width: `${done}%` }} />
          </div>
          <button type="button" onClick={onSkip} className="mt-1 min-h-9 text-[13px] font-bold underline underline-offset-2">
            Show me the answer now
          </button>
        </div>
      </div>
      {result && (
        <div className="mt-2">
          <Reasoning result={result} upTo={step} />
        </div>
      )}
    </section>
  );
}
