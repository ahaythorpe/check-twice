import type { CheckResult } from "@/lib/brain";
import { SCAM_OR_REAL } from "@/lib/scam-or-real";
import { SCAM_WORDS } from "@/lib/stopit";

export function ScamOrReal({ result }: { result: Pick<CheckResult, "scam_type"> }) {
  return (
    <details data-scam-or-real className="w-full rounded-2xl bg-white p-3 ring-1 ring-[#ead9b4]">
      <summary className="min-h-11 cursor-pointer content-center text-[17px] font-bold">{result.scam_type === "none" ? "Scam or real? How to tell" : `A fake ${SCAM_WORDS[result.scam_type]} or a real one?`}</summary>
      <ul className="mt-2 flex flex-col gap-3">
        {SCAM_OR_REAL[result.scam_type].map(([scam, real]) => (
          <li key={scam} className="grid grid-cols-2 gap-2 text-[15px] leading-relaxed">
            <p className="rounded-xl bg-[#fdecec] p-2.5">
              <b className="block text-[12px] tracking-wider text-[#8a1620] uppercase">✕ The scam</b>
              {scam}
            </p>
            <p className="rounded-xl bg-[#e6f4ea] p-2.5">
              <b className="block text-[12px] tracking-wider text-[#1c5a43] uppercase">✓ The real one</b>
              {real}
            </p>
          </li>
        ))}
      </ul>
    </details>
  );
}
