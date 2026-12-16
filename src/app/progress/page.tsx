// /progress: how the product changed, version by version, with real before and
// after screenshots and the note that drove each one. Static: the data lives in
// src/lib/learned.ts and the pictures in public/progress. Nothing here is typed
// in by hand that the repo does not back up.
import { TopTabs } from "@/components/ThemeSwitcher";
import { SnowDayScene } from "@/components/HeroScene";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { siteCounts } from "@/lib/visits";
import { characterArt } from "@/lib/art";
import { FEEDBACK, REPO_URL, VERSIONS, day, type Version } from "@/lib/learned";
import { COMMIT_TOTALS } from "@/lib/version-commits";
import { GitHubMark } from "@/components/GitHubMark";
import { VersionLinks } from "@/components/VersionLinks";

export const metadata: Metadata = {
  title: "Progress · Naughty or Nice?",
  description: "Every version of Naughty or Nice? with before and after screenshots and what drove the change.",
};

function Shot({ src, label, alt }: { src: string; label: string; alt: string }) {
  return (
    <figure className="flex min-w-0 flex-1 flex-col gap-1">
      <figcaption className="text-[11px] font-bold tracking-wider text-muted uppercase">{label}</figcaption>
      <a href={src} className="block overflow-hidden rounded-xl ring-1 ring-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading="lazy" className="max-h-80 w-full object-cover object-top" />
      </a>
    </figure>
  );
}

function Count({ n, label }: { n: number; label: string }) {
  return (
    <div className="card text-center">
      <p className="display text-4xl font-bold">{n.toLocaleString("en-AU")}</p>
      <p className="text-[13px] font-semibold">{label}</p>
    </div>
  );
}

const COUNT_PROOF = [
  ["Visitors", "Each browser gets a random id. We keep a scrambled copy and count it once a day. Robots are left out. The week adds up each day so one person on three days counts three times."],
  ["People who texted the Elf", "One phone is one person. Only a scrambled id is kept and never the number. Only real iMessages from Linq count."],
  ["Stamped NAUGHTY this week", "Real iMessages only. Checks on this website are not counted because judges and testers try samples here."],
  ["Versions and commits and pull requests", "Counted from the project's own history on release day. GitHub shows the same list."],
] as const;

// Live counts from our own store. Real numbers only: if the store does not answer nothing is shown.
async function UseCountsPanel() {
  await connection(); // always live
  const c = await siteCounts();
  if (!c) return <p className="card text-[15px] text-muted">The counter is not answering right now. No number is shown rather than a guess.</p>;
  return (
    <div data-use-counts className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Count n={c.visitorsToday} label="visitors today" />
        <Count n={c.visitorsWeek} label="visits in the last 7 days" />
        <Count n={c.visitorsAll} label={`visitors since ${day(c.since)}`} />
        <Count n={c.texters} label="people who texted the Elf" />
        <Count n={c.caughtWeek} label="texts stamped NAUGHTY this week" />
      </div>
      {/* Bella. 17 Dec: prove where these numbers come from. */}
      <details data-count-proof className="card text-[14px]" open>
        <summary className="cursor-pointer text-[15px] font-bold">Where these numbers come from</summary>
        <dl className="mt-2 flex flex-col gap-2 leading-snug">
          {COUNT_PROOF.map(([what, how]) => (
            <div key={what}>
              <dt className="font-bold">{what}</dt>
              <dd className="text-muted">{how}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-semibold">
          <a href="/api/counts" className="underline underline-offset-4">
            The live numbers as data
          </a>
          <a href={`${REPO_URL}/blob/main/src/lib/visits.ts`} className="underline underline-offset-4">
            The code that counts ↗
          </a>
          <a href={`${REPO_URL}/releases`} className="underline underline-offset-4">
            Every release on GitHub ↗
          </a>
        </p>
        <p className="mt-2 text-muted">Counting of visitors began on {day(c.since)}. Merry Shipmas keeps its own count of the same visits for the judges.</p>
      </details>
    </div>
  );
}

// One ornament on the candy cane pole: the version. what drove it. its pictures and what shipped.
// Every fifth one is carried by a character. The first version of each day gets a gold star.
const CARRIERS = ["bin-chicken", "santa", "porch-pirate", "postie-elf", "card-shark", "father-christmas", "krampus", "sheriff-elf", "snake-oil-snake", "world-santa", "parcel-fox", "nerd-elf"];
const COLOURS = ["red", "green", "gold"];

function Ornament({ v, i, latest = false }: { v: Version; i: number; latest?: boolean }) {
  const who = i % 5 === 2 ? characterArt(CARRIERS[Math.floor(i / 5) % CARRIERS.length]) : undefined;
  const newDay = VERSIONS[i - 1]?.date !== v.date;
  return (
    <li data-ornament className={`cane-item ${i % 2 ? "cane-right" : "cane-left"}`}>
      {newDay && (
        <p className="cane-day">
          <span aria-hidden>★</span> {day(v.date)}
        </p>
      )}
      <span aria-hidden className={`cane-bauble cane-${COLOURS[i % 3]}`}>
        <i />
        <b>{v.tag.slice(1)}</b>
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {who && <img src={who} alt="" width={92} height={92} loading="lazy" className="cane-who" />}
      <article className="card flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 className="display text-2xl font-semibold">
            {v.tag} <span className="text-muted">“{v.name}”</span>
            {latest && <span className="ml-2 rounded-full bg-nice/15 px-2 py-0.5 align-middle font-sans text-[11px] font-bold text-nice-ink">Latest</span>}
          </h2>
          <time dateTime={v.date} className="text-sm text-muted">
            {day(v.date)}
          </time>
        </div>
        <p className="rounded-xl bg-white p-3 text-[15px] ring-1 ring-line">
          <strong>What drove it ({v.source}): </strong>
          {v.drivenBy}
          {v.noteAt && <span className="text-muted"> Note received {v.noteAt}.</span>}
        </p>
        {v.shots?.map((s) => (
          <div key={s.what} className="flex flex-col gap-1.5">
            <h3 className="text-[15px] font-bold">{s.what}</h3>
            <div className="flex gap-3">
              {s.before && <Shot src={`/progress/${v.tag}/${s.before}`} label={`Before${s.beforeAt ? ` · ${s.beforeAt}` : ""}`} alt={`${s.what} before ${v.tag}`} />}
              <Shot src={`/progress/${v.tag}/${s.after}`} label={`${s.before ? "After" : "This version"}${s.afterAt ? ` · ${s.afterAt}` : ""}`} alt={`${s.what} in ${v.tag}`} />
            </div>
          </div>
        ))}
        {v.confirmed && (
          // The loop closed: the tester tried the fix and wrote back.
          <figure data-confirmed className="flex flex-col gap-1.5 rounded-xl bg-nice-ink/10 p-3 ring-1 ring-nice-ink/30">
            <figcaption className="text-[11px] font-bold tracking-wider text-nice-ink uppercase">
              ✓ Confirmed by {v.confirmed.who} · {v.confirmed.at}
            </figcaption>
            <blockquote className="display text-[17px] leading-snug">&ldquo;{v.confirmed.words}&rdquo;</blockquote>
            {v.confirmed.shot && (
              <a href={`/progress/${v.tag}/${v.confirmed.shot}`} className="block overflow-hidden rounded-lg ring-1 ring-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/progress/${v.tag}/${v.confirmed.shot}`} alt={`${v.confirmed.who}'s reply on Merry Shipmas: ${v.confirmed.words}`} loading="lazy" className="w-full" />
              </a>
            )}
          </figure>
        )}
        <ul className="list-disc space-y-1 pl-5 text-[15px]">
          {v.shipped.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <VersionLinks tag={v.tag} />
      </article>
    </li>
  );
}

const ON_SHOW = 12;

export default function Progress() {
  return (
    <main className="on-snow mx-auto flex w-full max-w-5xl flex-1 flex-col gap-7 px-5 py-8 sm:py-14">
      <SnowDayScene />
      <TopTabs current="/progress" />
      <header className="flex flex-col gap-2">
        <Link href="/" className="text-sm font-semibold tracking-wide text-muted uppercase hover:text-gold">
          ← Naughty or Nice?
        </Link>
        <h1 className="display text-4xl leading-tight font-bold sm:text-5xl">Progress</h1>
        <p className="text-base text-muted">How it changed, version by version. Every picture is a real screenshot of that version.</p>
        <div data-github-card className="card mt-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[16px] leading-snug">
            <strong className="block text-[18px]">Built in the open on GitHub</strong>
            <span data-version-totals>
              {VERSIONS.length} versions released · {COMMIT_TOTALS.commits} commits · {COMMIT_TOTALS.pullRequests} merged pull requests
            </span>
          </p>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="chip min-h-12 shrink-0 justify-center border-ink bg-[#1b1b1b] px-5 text-[16px] font-bold text-white no-underline">
            <GitHubMark /> See the code
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
          <a href={`${REPO_URL}/commits/main`} className="underline underline-offset-4">
            Every commit ↗
          </a>
          <a href={`${REPO_URL}/pulls?q=is%3Apr+is%3Amerged`} className="underline underline-offset-4">
            Every merged change ↗
          </a>
          <a href={`${REPO_URL}/releases`} className="underline underline-offset-4">
            Every release ↗
          </a>
          <a href={`${REPO_URL}/blob/main/docs/CHECK_LOG.md`} className="underline underline-offset-4">
            The check log ↗
          </a>
        </p>
      </header>

      <section aria-labelledby="used-heading" className="flex flex-col gap-2">
        <h2 id="used-heading" className="display text-2xl font-semibold">
          Who has used it
        </h2>
        <Suspense fallback={<p className="card text-[15px]">Counting.</p>}>
          <UseCountsPanel />
        </Suspense>
      </section>

      <section aria-labelledby="journey-heading" className="mx-auto flex w-full max-w-2xl flex-col gap-2">
        <h2 id="journey-heading" className="display text-2xl font-semibold">
          The first day in one minute
        </h2>
        {/* Built from the same screenshots as the list below. No sound, so no captions track is needed. */}
        <video controls preload="none" playsInline poster="/progress/journey-poster.jpg" className="w-full rounded-xl ring-1 ring-line" aria-describedby="journey-about">
          <source src="/progress/journey.mp4" type="video/mp4" />
        </video>
        <p id="journey-about" className="text-[14px] text-muted">
          A silent one-minute slideshow: where it started, each tester&apos;s note with the time it arrived, a tester&apos;s reply after trying the fix, the before and after picture for each fix, and the test score. Everything in it is also written out below.
        </p>
      </section>

      <section aria-labelledby="demo-heading" className="mx-auto flex w-full max-w-2xl flex-col gap-2">
        <h2 id="demo-heading" className="display text-2xl font-semibold">
          See it on a real phone
        </h2>
        {/* Bella's own screen recording, trimmed. No sound, so no captions track is needed. */}
        <video controls preload="none" playsInline poster="/progress/demo-poster.jpg" className="mx-auto w-full max-w-xs rounded-xl ring-1 ring-line" aria-describedby="demo-about">
          <source src="/progress/demo.mp4" type="video/mp4" />
        </video>
        <p id="demo-about" className="text-[14px] text-muted">
          A silent 45-second screen recording from Bella&apos;s iPhone on 14 December: a screenshot of a fake myGov email goes in, the Elf stamps it NAUGHTY with three reasons and its sources, then the Stop it list is ticked off, including the real FTC report page and the family warning. Trimmed from a longer recording, with her email address blurred.{" "}
          <a href="/progress/demo.mp4" className="font-semibold underline underline-offset-4">
            Open the video on its own
          </a>
        </p>
      </section>

      <section id="versions" aria-labelledby="versions-heading" className="flex scroll-mt-4 flex-col gap-4">
        <h2 id="versions-heading" className="display text-2xl font-semibold">
          Every version. One ornament each
        </h2>
        {/* Bella. 17 Dec: a candy cane pole all the way down with ornaments hanging off it. */}
        <div className="cane">
          <span aria-hidden className="cane-hook" />
          <ol className="cane-line">
            {VERSIONS.slice(0, ON_SHOW).map((v, i) => (
              <Ornament key={v.tag} v={v} i={i} latest={i === 0} />
            ))}
          </ol>
          <details data-older-versions className="cane-more">
            <summary className="btn btn-check mx-auto flex w-full max-w-md cursor-pointer items-center justify-center text-center text-[16px]">See {VERSIONS.length - ON_SHOW} earlier versions</summary>
            <ol className="cane-line">
              {VERSIONS.slice(ON_SHOW).map((v, i) => (
                <Ornament key={v.tag} v={v} i={i + ON_SHOW} />
              ))}
            </ol>
          </details>
        </div>
      </section>

      <section aria-labelledby="said-heading" className="flex flex-col gap-3">
        <h2 id="said-heading" className="display text-2xl font-semibold">
          What testers said
        </h2>
        {FEEDBACK.length === 0 ? (
          <p className="card text-[15px]">No outside tester notes yet. So far every change came from Bella&apos;s own testing on her phone. The first real quotes will go here, word for word, with the fix they caused.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {FEEDBACK.map((f) => (
              <li key={`${f.pr}-${f.words}`} className="card flex flex-col gap-2 text-[15px]">
                <p className="text-sm text-muted">
                  <time dateTime={f.date}>{day(f.date)}</time> · {f.who} ({f.source})
                </p>
                <blockquote className="display text-lg leading-snug">“{f.words}”</blockquote>
                <p>
                  <strong>What we changed: </strong>
                  {f.change}{" "}
                  <a href={`${REPO_URL}/pull/${f.pr}`} className="font-semibold underline underline-offset-4">
                    PR #{f.pr}
                  </a>
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
