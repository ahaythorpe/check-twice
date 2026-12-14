"use client";
// Already paid or shared details: pick your bank and get its own fraud number
// (read on the bank's own website) with a tap to call, how to freeze the card
// where the bank says how, and what to say. Any other bank gets the number on
// the back of the card. Then report it and warn family.
import { useState } from "react";
import { OTHER_BANK, SAY_TO_BANK, type Bank } from "@/lib/agents";
import { TelLink } from "./Tel";

export function PaidPath({ banks, unconfirmed = [] }: { banks: Bank[]; unconfirmed?: string[] }) {
  const [pick, setPick] = useState<string>();
  const bank = banks.find((b) => b.id === pick);
  return (
    <div data-paid-path className="mt-1.5 flex flex-col gap-2 text-[13px]">
      <p className="font-semibold text-ink">Which bank is it?</p>
      <div role="group" aria-label="Which bank is it?" className="flex flex-wrap gap-1.5">
        {[...banks.map((b) => ({ id: b.id, name: b.name })), { id: "other", name: "Other" }].map((b) => (
          <button key={b.id} type="button" aria-pressed={pick === b.id} onClick={() => setPick(b.id)} className={`rounded-full border px-2.5 py-1 font-bold ${pick === b.id ? "border-ink bg-ink text-white" : "border-line bg-white text-ink"}`}>
            {b.name}
          </button>
        ))}
      </div>
      {pick && (
        <div role="status" className="info-ring flex flex-col gap-1 rounded-xl bg-white/80 px-3 py-2 text-ink">
          {bank ? (
            <>
              <p className="text-[15px]">
                Call {bank.name} now: <TelLink number={bank.fraud} className="text-[16px]" />
              </p>
              {bank.note && <p>{bank.note}</p>}
              {bank.abroad && (
                <p>
                  From overseas: <TelLink number={bank.abroad} />
                </p>
              )}
              {bank.freeze && <p>{bank.freeze}</p>}
              <p className="text-muted">
                This number is from the bank&apos;s own website.{" "}
                <a href={bank.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                  See the page<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            </>
          ) : (
            <>
              <p className="text-[15px]">{OTHER_BANK}</p>
              {unconfirmed.length > 0 && <p className="text-muted">We have not confirmed a number for {unconfirmed.join(" or ")} yet. Use your card.</p>}
            </>
          )}
          <p>Say: &ldquo;{SAY_TO_BANK}&rdquo;</p>
          <p className="font-semibold">Then report it and warn your family. Both are in this list.</p>
        </div>
      )}
    </div>
  );
}
