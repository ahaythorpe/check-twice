// One small line under an answer: what each of the five Elf agents did. Tap it
// for one line each. The words come from the real result (src/lib/agent-trace.ts).
import type { CheckResult } from "@/lib/brain";
import { agentTrace, traceLine } from "@/lib/agent-trace";
import { Reasoning } from "./Reasoning";

export function AgentTrace({ result }: { result: Pick<CheckResult, "verdict" | "score" | "country"> }) {
  return (
    <details data-agent-trace className="agent-trace rounded-xl bg-white/70 px-3 py-2 text-[12px] leading-snug text-[#1b1b1b]">
      <summary className="cursor-pointer">
        {traceLine(result).map((t) => (
          <span key={t} className="mr-2 inline-block">
            {t} <span className="font-bold text-[#1f6b3a]">✓</span>
          </span>
        ))}
      </summary>
      <ol className="mt-1.5 flex flex-col gap-1">
        {agentTrace(result).map((s, i) => (
          <li key={s.id}>
            <strong>
              {i + 1}. {s.name}
            </strong>
            : {s.does}
          </li>
        ))}
      </ol>
      <p className="mt-2 mb-1.5 font-bold">What they found</p>
      <Reasoning result={result} />
    </details>
  );
}
