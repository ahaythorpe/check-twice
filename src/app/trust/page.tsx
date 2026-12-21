// /trust: how good the checker is and how it treats people's data, in plain
// words. The score is worked out from data/eval.json when the site is built, by
// the same code as `npm run eval`. Static page.
import { TopTabs } from "@/components/ThemeSwitcher";
import type { Metadata } from "next";
import Link from "next/link";
import { REPO_URL } from "@/lib/learned";
import { LanguageProof } from "@/components/LanguageProof";
import { evalSummary, pct } from "@/lib/evalscore";

export const metadata: Metadata = {
  title: "Trust · Check Twice",
  description: "How often the Elf gets it right, what it gets wrong, and what happens to your message.",
};

const PROMISES: { title: string; detail: string; proof: string; href: string }[] = [
  { title: "Your number is never stored", detail: "It is turned into a scrambled id before anything is saved or logged. The raw number goes no further than one line of code.", proof: "hash.ts", href: "/blob/main/src/lib/hash.ts" },
  { title: "Links are never opened", detail: "The Elf reads a link as text and compares it with the real company's address. It never visits it.", proof: "brain.ts", href: "/blob/main/src/lib/brain.ts" },
  { title: "Visits are counted without knowing who you are", detail: "Your browser makes a random id. We keep a scrambled copy of it to count visitors on the Progress page. No name, no number and no address. Merry Shipmas counts the same way for the judges.", proof: "visits.ts", href: "/blob/main/src/lib/visits.ts" },
  { title: "Reports are deleted after 7 days", detail: "A full report page is kept for a week under a random address, with phone numbers, emails and names removed.", proof: "store.ts", href: "/blob/main/src/lib/store.ts" },
  { title: "The public pages show no personal details", detail: "The Naughty List keeps no message text. The live chat has phone numbers, emails and names removed.", proof: "redact.ts", href: "/blob/main/src/lib/redact.ts" },
  { title: "Only real Linq messages get an answer", detail: "Every incoming message is checked for Linq's signature and its age, and each one is handled once.", proof: "webhook tests", href: "/blob/main/tests/linq.test.ts" },
  { title: "Nothing is sent for you", detail: "The Elf writes the report or the warning. You press send, call or submit yourself.", proof: "OneTap.tsx", href: "/blob/main/src/components/OneTap.tsx" },
  { title: "Screenshots stay on your device", detail: "The words in a screenshot are read in your own browser. The picture is not uploaded.", proof: "ScanBox.tsx", href: "/blob/main/src/components/ScanBox.tsx" },
  { title: "Official sources only", detail: "Every warning sign comes from a list published by an official body: in Australia Scamwatch, the ACMA, myGov, Services Australia and Australia Post; in the US the FTC and the USPS Inspection Service; in the UK the NCSC. The card cites the one that matches the message. Bank numbers were read on each bank's own site.", proof: "red-flags.json", href: "/blob/main/data/red-flags.json" },
];

export default function Trust() {
  const s = evalSummary();
  const unsure = s.caught.fn - s.flagged.fn; // scams that got NOT SURE instead of NAUGHTY
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-7 px-5 py-8 sm:py-14">
      <TopTabs current="/trust" />
      <header className="flex flex-col gap-2">
        <Link href="/" className="back-home">
          ← Home
        </Link>
        <h1 className="display text-4xl leading-tight font-bold sm:text-5xl">Trust</h1>
        <p className="text-base text-muted">How often the Elf gets it right, where it falls short, and what happens to your message.</p>
      </header>

      <section aria-labelledby="score-heading" className="card flex flex-col gap-3">
        <h2 id="score-heading" className="display text-2xl font-semibold">
          The score
        </h2>
        <p className="text-[15px] font-semibold" data-eval-line>
          Eval: {s.correct}/{s.total} correct (updated {s.updated})
        </p>
        <p className="text-[14px]" data-eval-countries>
          By country:{" "}
          {s.byCountry.map((c, i) => (
            <span key={c.country}>
              {i > 0 && " · "}
              {c.country === "WORLD" ? "Other languages" : c.country} {c.correct}/{c.total}
            </span>
          ))}
        </p>
        <p className="text-[15px]">
          We test the Elf on {s.total} messages written to look like real texts, mostly Australian with some from the US and UK: {s.scams} scams and {s.real} genuine ones. &ldquo;Correct&rdquo; is the strict count: a scam stamped NAUGHTY, or a genuine message stamped NICE.
        </p>
        <dl className="grid grid-cols-2 gap-3 text-center">
          <div className="rounded-xl bg-white p-3 ring-1 ring-line">
            <dt className="text-[13px] font-semibold">Scams it warned about</dt>
            <dd className="display text-3xl font-bold text-nice-ink">
              {s.flagged.tp} of {s.scams}
            </dd>
            <dd className="text-[12px] text-muted">stamped NAUGHTY or NOT SURE ({pct(s.flagged.recall)})</dd>
          </div>
          <div className="rounded-xl bg-white p-3 ring-1 ring-line">
            <dt className="text-[13px] font-semibold">Genuine messages left alone</dt>
            <dd className="display text-3xl font-bold text-nice-ink">
              {s.flagged.tn} of {s.real}
            </dd>
            <dd className="text-[12px] text-muted">stamped NICE</dd>
          </div>
          <div className="rounded-xl bg-white p-3 ring-1 ring-line">
            <dt className="text-[13px] font-semibold">Scams stamped NAUGHTY outright</dt>
            <dd className="display text-3xl font-bold">
              {s.caught.tp} of {s.scams}
            </dd>
            <dd className="text-[12px] text-muted">{pct(s.caught.recall)}; the other {unsure} got NOT SURE</dd>
          </div>
          <div className="rounded-xl bg-white p-3 ring-1 ring-line">
            <dt className="text-[13px] font-semibold">Genuine messages called NAUGHTY</dt>
            <dd className="display text-3xl font-bold">{s.caught.fp}</dd>
            <dd className="text-[12px] text-muted">a false alarm at the top level</dd>
          </div>
        </dl>
        <h3 className="text-[15px] font-bold">Where it falls short</h3>
        <ul className="list-disc space-y-1 pl-5 text-[15px]">
          <li>
            {unsure
              ? `It is cautious. ${unsure} of the ${s.scams} scams got NOT SURE rather than NAUGHTY: mostly fake bank alerts with a phone number to call, and investment or job offers with no link.`
              : `All ${s.scams} scams on this list now get NAUGHTY. The last six were fixed on 21 December using this same list, so a perfect score here does not mean it catches every scam.`}
          </li>
          <li>The Elf reads English best. Its Language Elf names the language and knows the commonest scam words in eleven more (Japanese, Chinese, Korean, Russian, Spanish, French, German, Italian, Portuguese, Dutch and Indonesian), so those scams can still be stamped NAUGHTY. A message it cannot fully read is never stamped NICE: it gets NOT SURE and one question. No message is sent to a translation service.</li>
          <li>The Elf was improved using these same messages, so this score shows it handles what we have seen. A brand new kind of scam can still get past it.</li>
          <li>NICE means no red flags were found. It is not a guarantee. If money has already moved, call your bank first.</li>
        </ul>
        <p className="text-[13px] text-muted">
          The number on this page is worked out from{" "}
          <a href={`${REPO_URL}/blob/main/data/eval.json`} className="font-semibold underline underline-offset-2">
            the test messages
          </a>{" "}
          each time the site is built, so it cannot be typed in by hand.
        </p>
      </section>

      <LanguageProof />

      <section aria-labelledby="data-heading" className="flex flex-col gap-3">
        <h2 id="data-heading" className="display text-2xl font-semibold">
          What happens to your message
        </h2>
        {/* The journey as a picture (Bella. 17 Dec): text to verdict and back. */}
        <ol data-journey aria-label="The journey of your message" className="card candy-frame grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
          {[["📱", "You text it"], ["🔐", "Linq signs it"], ["🙈", "Numbers hidden"], ["🧝", "Five Elves check"], ["🏛️", "Official sources"], ["🔴", "NAUGHTY or NICE"], ["💬", "Answer in Messages"], ["✋", "You press send"]].map(([icon, label], n) => (
            <li key={label} className="journey-step flex flex-col items-center gap-1.5 text-center">
              <span aria-hidden className="grid size-16 place-items-center rounded-full border-[3px] border-ink bg-white text-3xl">
                {icon}
              </span>
              <b className="text-[14px] leading-snug">
                {n + 1}. {label}
              </b>
            </li>
          ))}
        </ol>
        <ul className="grid gap-4 sm:grid-cols-2">
          {PROMISES.map((p) => (
            <li key={p.title} className="card flex flex-col gap-3 !p-5">
              <h3 className="text-[18px] leading-snug font-bold">✅ {p.title}</h3>
              <details>
                <summary className="min-h-11 cursor-pointer content-center text-[14px] font-bold underline underline-offset-4">How</summary>
                <p className="mt-2 text-[16px] leading-loose">{p.detail}</p>
              </details>
              <a href={`${REPO_URL}${p.href}`} className="chip mt-auto min-h-11 justify-center border-ink bg-[#f6e3a6] text-[14px] font-bold no-underline">
                Proof: {p.proof} ↗
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
