// The Elves' working. written out.
import { characterArt } from "@/lib/art";
import { reasoning } from "@/lib/reasoning";
import type { CheckResult } from "@/lib/brain";

export function Reasoning({ result, upTo }: { result: Pick<CheckResult, "verdict" | "score" | "country">; upTo?: number }) {
  return (
    <ol data-reasoning className="flex flex-col gap-1.5 text-[13px] leading-snug text-[#1b1b1b]">
      {reasoning(result)
        .slice(0, upTo)
        .map((t) => (
          <li key={`${t.who}-${t.line}`} className="animate-rise flex items-start gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={characterArt(t.face)} alt="" width={28} height={28} className="size-7 shrink-0 object-contain" />
            <span>
              <strong>{t.who}: </strong>
              {t.line}
            </span>
          </li>
        ))}
    </ol>
  );
}
