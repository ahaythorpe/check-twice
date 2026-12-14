"use client";
// Santa's one-tap buttons on a report page. Each one prepares something and the
// person presses send, call or submit themselves: nothing is sent for them.
import { characterArt } from "@/lib/art";
import { useState } from "react";
import { SCAMWATCH } from "@/lib/stopit";

type Props = {
  call?: { name: string; number: string; note?: string };
  sayClicked: string;
  sayPaid: string;
  report: string;
  warning: string;
  block: { iphone: string; android: string };
};

const SANTA = characterArt("santa");

export function OneTap({ call, sayClicked, sayPaid, report, warning, block }: Props) {
  const [done, setDone] = useState<string | null>(null);
  const copy = async (what: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(what);
    } catch {
      setDone(`${what}-failed`);
    }
  };
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ text: warning });
        return;
      } catch {
        // They closed the share sheet: fall through to copying.
      }
    }
    copy("warning", warning);
  };
  return (
    <section aria-labelledby="onetap-heading" className="card flex w-full flex-col gap-3 text-left">
      <h2 id="onetap-heading" className="display text-xl font-semibold">
        {SANTA && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={SANTA} alt="Santa" width={36} height={36} className="mr-2 inline-block size-9 object-contain align-middle" />
        )}
        Santa&apos;s one-tap buttons
      </h2>

      <div className="flex flex-col gap-1.5">
        <h3 className="text-[15px] font-bold">1. Report it</h3>
        <p className="rounded-lg bg-snow p-2 text-[13px] ring-1 ring-line">{report}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="chip border-ink bg-white text-[13px]" onClick={() => copy("report", report)}>
            {done === "report" ? "✓ Copied" : "Copy my report"}
          </button>
          <a className="chip border-ink bg-white text-[13px]" href={SCAMWATCH} target="_blank" rel="noopener noreferrer">
            Open Scamwatch ↗
          </a>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <h3 className="text-[15px] font-bold">2. {call ? `Call ${call.name}` : "Call your bank"}</h3>
        {call ? (
          <a className="btn btn-check self-start text-[16px]" href={`tel:${call.number.replace(/\s/g, "")}`}>
            📞 Call {call.number}
          </a>
        ) : (
          <p className="text-[13px] text-muted">Use the number on the back of your card, never one from the message.</p>
        )}
        {call?.note && <p className="text-[13px] text-muted">{call.note.charAt(0).toUpperCase() + call.note.slice(1)}. This number is from {call.name}&apos;s own website.</p>}
        <details className="text-[13px]">
          <summary className="cursor-pointer font-semibold underline underline-offset-2">What to say</summary>
          <p className="mt-1">
            <strong>If you only clicked:</strong> “{sayClicked}”
          </p>
          <p className="mt-1">
            <strong>If you paid or gave details:</strong> “{sayPaid}”
          </p>
        </details>
      </div>

      <div className="flex flex-col gap-1.5">
        <h3 className="text-[15px] font-bold">3. Warn your family</h3>
        <p className="rounded-lg bg-snow p-2 text-[13px] ring-1 ring-line">{warning}</p>
        <button type="button" className="chip self-start border-ink bg-white text-[13px]" onClick={share}>
          {done === "warning" ? "✓ Copied" : "Share the warning"}
        </button>
      </div>

      <details className="text-[13px]">
        <summary className="cursor-pointer text-[15px] font-bold">Block the sender</summary>
        <p className="mt-1">
          <strong>iPhone:</strong> {block.iphone}
        </p>
        <p className="mt-1">
          <strong>Android:</strong> {block.android}
        </p>
      </details>
      <p role="status" className="sr-only">
        {done && !done.endsWith("failed") ? "Copied" : ""}
      </p>
    </section>
  );
}
