// /r/[id]: the full report for one check, opened from the link the Elf sends
// in iMessage. Reports are kept for 7 days and hold no phone number.
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import scripts from "../../../../data/scripts.json";
import { OneTap } from "@/components/OneTap";
import { StartButton } from "@/components/StartButton";
import { VerdictCard } from "@/components/VerdictCard";
import { BRANDS, contactFor, reportText } from "@/lib/brain";
import { familyWarning } from "@/lib/stopit";
import { getResult } from "@/lib/store";

export const metadata: Metadata = {
  title: "Your report · Naughty or Nice?",
  description: "The Elf checked a message twice. See the warning signs and what to do next.",
  robots: { index: false, follow: false },
};

async function Report({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const stored = await getResult(id);
  if (!stored) {
    return (
      <div className="card w-full text-center">
        <h2 className="display text-2xl font-semibold">This report has gone</h2>
        <p className="mt-2 text-[15px]">Reports are kept for 7 days, or the link may be mistyped. Send the message to the Elf again for a fresh one.</p>
      </div>
    );
  }
  const { result, text } = stored;
  const contact = contactFor(result.brand);
  const who = result.brand ? BRANDS[result.brand].name : "the company";
  return (
    <>
      <section aria-label="The report" className="card flex w-full flex-col gap-2.5 text-left">
        <VerdictCard result={result} message={text} />
      </section>
      {result.verdict !== "NICE" && (
        <OneTap
          call={contact?.call ? { name: contact.name, number: contact.call, note: contact.call_note } : undefined}
          sayClicked={scripts.bank_clicked.replace("{brand}", who)}
          sayPaid={scripts.bank_paid.replace("{brand}", who)}
          report={reportText({ verdict: result.verdict, scam_type: result.scam_type, brand: result.brand, signs: result.signs }, new Date(stored.at))}
          warning={familyWarning({ scam_type: result.scam_type })}
          block={{ iphone: scripts.block.iphone.steps, android: scripts.block.android.steps }}
        />
      )}
    </>
  );
}

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center gap-4 px-4 py-5 sm:py-10">
      <header className="flex w-full flex-col gap-1">
        <Link href="/" className="text-sm font-semibold tracking-wide text-muted uppercase hover:text-gold">
          ← Naughty or Nice?
        </Link>
        <h1 className="display text-3xl leading-tight font-bold sm:text-4xl">Your full report</h1>
      </header>
      <Suspense fallback={<p className="card w-full text-center text-[15px]">📜 Unrolling your report...</p>}>
        <Report params={params} />
      </Suspense>
      <div className="flex w-full flex-col items-center gap-1.5">
        <StartButton />
        <p className="text-[13px] text-muted">Back to the chat: one tap opens iMessage.</p>
      </div>
      <p className="text-center text-[13px] text-muted">A second opinion, not a guarantee. This page is private to this link and is deleted after 7 days.</p>
    </main>
  );
}
