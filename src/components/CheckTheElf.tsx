"use client";
// You check the Elf (v3.18.0. Bella: "people should at the end be given the checklist
// so they can verify the elf has done it and is happy with it"). Four quick ticks
// made from the real result. Nothing is sent anywhere.
import Link from "next/link";
import { useId, useState } from "react";
import type { CheckResult } from "@/lib/brain";
import { COUNTRY_NAME } from "@/lib/country";

export function checksFor(result: Pick<CheckResult, "verdict" | "score" | "country">): string[] {
  const signs = result.score?.signals.slice(0, 2).map((s) => s.label) ?? [];
  return [
    "The Elf read the right message",
    signs.length ? `I can see it too: ${signs.join(". ")}` : "I looked and saw nothing odd in it",
    result.country && result.country !== "OTHER" ? `${COUNTRY_NAME[result.country].replace(/^the /, "")} is my country` : "The advice fits where I live",
    result.verdict === "NICE" ? "I know who sent it" : "I know what to do next",
  ];
}

export function CheckTheElf({ result, onFeedback }: { result: CheckResult; onFeedback: () => void }) {
  const id = useId();
  const checks = checksFor(result);
  const [done, setDone] = useState<number[]>([]);
  const happy = done.length === checks.length;
  return (
    <section data-check-elf aria-labelledby={id} className="w-full rounded-2xl border-2 border-[#1f6b3a] bg-white p-3 text-[14px]">
      <h3 id={id} className="text-[15px] font-bold">
        Now you check the Elf
      </h3>
      <ul className="mt-1.5 flex flex-col">
        {checks.map((c, i) => (
          <li key={c}>
            <label className="flex min-h-10 cursor-pointer items-center gap-2.5 leading-snug">
              <input type="checkbox" checked={done.includes(i)} onChange={(e) => setDone((d) => (e.target.checked ? [...d, i] : d.filter((x) => x !== i)))} className="size-5 shrink-0 accent-[#1f6b3a]" />
              {c}
            </label>
          </li>
        ))}
      </ul>
      <p role="status" className="mt-1 font-semibold">
        {happy ? "All good. The Elf did its job and you checked it twice." : `${done.length} of ${checks.length} checked`}
      </p>
      {!happy && (
        <Link href="/#feedback" onClick={onFeedback} className="mt-1 inline-block font-semibold underline underline-offset-2">
          Something is wrong. Tell the Elf
        </Link>
      )}
    </section>
  );
}
