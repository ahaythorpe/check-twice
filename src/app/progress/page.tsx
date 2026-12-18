// /progress: how the product changed, version by version, with real before and
// after screenshots and the note that drove each one. Static: the data lives in
// src/lib/learned.ts and the pictures in public/progress. Nothing here is typed
// in by hand that the repo does not back up.
import { FullScreenButton } from "@/components/FullScreenButton";
import { TopTabs } from "@/components/ThemeSwitcher";
import { SnowDayScene } from "@/components/HeroScene";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { siteCounts } from "@/lib/visits";
import { feedbackSummary } from "@/lib/feedback-form";
import { characterArt } from "@/lib/art";
import { EVAL_ITEMS, score } from "@/lib/evalscore";
import { KIND, KEY, KEY_SOURCE, NOTES, PARTS, type Note } from "@/lib/story";
import { WaitingNotes } from "@/components/WaitingNotes";
import { FeedbackSummary } from "@/components/FeedbackSummary";
import { CameBack } from "@/components/CameBack";
import { WhyNumbersDiffer } from "@/components/WhyNumbersDiffer";
import { OUTSIDE_TESTERS, TesterBrag } from "@/components/TesterBrag";
import { REPO_URL, VERSIONS, day, type Version } from "@/lib/learned";
import { COMMIT_TOTALS, releaseTime } from "@/lib/version-commits";
import { githubTotals } from "@/lib/github-totals";
import { GitHubMark } from "@/components/GitHubMark";
import { VersionLinks } from "@/components/VersionLinks";
import { Drawer } from "@/components/Drawer";
import { RememberGrid } from "@/components/RememberGrid";

export const metadata: Metadata = {
  title: "Progress · Check Twice",
  description: "Every version of Check Twice with before and after screenshots and what drove the change.",
};

function Shot({ src, label, alt }: { src: string; label: string; alt: string }) {
  return (
    <figure className="flex min-w-0 flex-1 flex-col gap-1">
      <figcaption className="text-[11px] font-bold tracking-wider text-muted uppercase">{label}</figcaption>
      <a href={src} className="block overflow-hidden rounded-xl ring-1 ring-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading="lazy" className="mx-auto aspect-[10/16] w-full max-w-[190px] object-cover object-top" />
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
  ["Versions and commits and pull requests", "Commits and merged changes are asked from GitHub each hour. GitHub shows the same list."],
] as const;

// Live counts from our own store. Real numbers only: if the store does not answer nothing is shown.
async function UseCountsPanel() {
  await connection(); // always live
  const c = await siteCounts();
  if (!c) return <p className="card text-[15px] text-muted">The counter is not answering right now. No number is shown rather than a guess.</p>;
  return (
    <div data-use-counts className="flex flex-col gap-3">
      {/* A picture of the real counts (Bella. 17 Dec: less text). */}
      <figure data-visit-chart className="card candy-frame flex flex-col gap-2">
        <figcaption className="text-[17px] font-bold">
          Visitors each day <span className="ml-1 rounded-full bg-nice/15 px-2 py-0.5 text-[12px] text-nice-ink">● live</span>
        </figcaption>
        <ol className="flex h-48 items-end gap-2">
          {c.daily.map((d) => (
            <li key={d.day} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
              <b className="text-[15px]">{d.n}</b>
              <span aria-hidden className="visit-bar w-full max-w-14" style={{ height: `${Math.max(4, (d.n / Math.max(1, ...c.daily.map((x) => x.n))) * 70)}%` }} />
              <span className="text-[11px] font-semibold whitespace-nowrap text-muted">{day(d.day).split(" ").slice(0, 2).join(" ")}</span>
            </li>
          ))}
        </ol>
      </figure>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Count n={c.visitorsAll} label={`👥 visitors since ${day(c.since)}`} />
        <Count n={c.visitorsWeek} label="📅 visits in 7 days" />
        <Count n={c.texters} label="💬 people who texted the Elf" />
        <Count n={c.caughtWeek} label="🚫 NAUGHTY texts this week" />
      </div>
      {/* Bella. 17 Dec: prove where these numbers come from. */}
      <details data-count-proof className="card text-[14px]">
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

// Notes typed into the form on the home page. The store gives a count and an average only:
// a person reads each note before any words are shown here.
async function WebFormCount() {
  await connection();
  const f = await feedbackSummary();
  if (!f?.count) return null;
  return (
    <p data-web-form className="mt-3 rounded-2xl bg-white p-3 text-[14px] leading-snug">
      <strong>From the feedback form on the home page: </strong>
      {f.count} {f.count === 1 ? "note" : "notes"}. Average {f.average} out of 5 for how useful it was.{" "}
      <Link href="/" className="font-semibold underline underline-offset-2">
        Add yours
      </Link>
    </p>
  );
}

function Totals({ commits, pullRequests }: { commits: number; pullRequests: number }) {
  return (
    <ul data-version-totals className="mt-2 flex list-disc flex-col gap-1.5 pl-5">
      <li>
        <a href={`${REPO_URL}/releases`} className="underline underline-offset-4">
          <b>{VERSIONS.length}</b> versions released in <b>{DAYS}</b> days ↗
        </a>
      </li>
      <li>
        <a href={`${REPO_URL}/commits/main`} className="underline underline-offset-4">
          <b>{commits}</b> commits ↗
        </a>
      </li>
      <li>
        <a href={`${REPO_URL}/pulls?q=is%3Apr+is%3Amerged`} className="underline underline-offset-4">
          <b>{pullRequests}</b> merged pull requests ↗
        </a>
      </li>
    </ul>
  );
}
async function LiveTotals() {
  const t = await githubTotals();
  return <Totals commits={t.commits} pullRequests={t.pullRequests} />;
}

const DAYS = new Set(VERSIONS.map((v) => v.date)).size;
const CAME_BACK = new Set(NOTES.filter((n) => n.back).map((n) => n.who)).size;
const OUTSIDE = OUTSIDE_TESTERS;
const RIGHT = EVAL_ITEMS.length - score((v) => v === "NAUGHTY").fn - score((v) => v !== "NICE").fp;
const PARADE = ["santa", "porch-pirate", "bin-chicken", "postie-elf", "card-shark", "father-christmas", "krampus", "catfish", "sheriff-elf", "drop-bear", "snake-oil-snake", "parcel-fox", "tax-weasel", "world-santa", "chip-thief-seagull", "nerd-elf"];
const WHOSE = { "outside user": "Outside person", "peer builder": "Internal tester", "own testing": "My own test" } as const;

// Two phone-sized pictures side by side. Tap one to see it whole.
function Pair({ before, after, what, beforeLabel = "Before", afterLabel = "After" }: { before?: string; after: string; what: string; beforeLabel?: string; afterLabel?: string }) {
  return (
    <div className="pair">
      {[[before, beforeLabel, "was"], [after, afterLabel, "now"]].map(
        ([file, label, when]) =>
          file && (
            <figure key={when} className={`pair-${when}`}>
              <figcaption>{label}</figcaption>
              <a href={`/progress/story/${file}.jpg`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/progress/story/${file}.jpg`} alt={`${what}. ${label}`} width={150} height={240} loading="lazy" />
              </a>
            </figure>
          ),
      )}
    </div>
  );
}

// Each note has a friend beside the name. A different one from card to card (Bella. 17 Dec).
const NOTE_FRIENDS = ["postie-elf", "nerd-elf", "sheriff-elf", "globe-elf", "father-christmas", "bin-chicken", "parcel-fox", "catfish"];

function NoteCard({ n }: { n: Note }) {
  const friend = characterArt(NOTE_FRIENDS[NOTES.indexOf(n) % NOTE_FRIENDS.length]);
  return (
    <li data-note={n.part} className="note-card">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="text-[13px] font-bold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={friend} alt="" width={56} height={56} loading="lazy" className="mr-2 inline-block size-14 object-contain align-middle" />
          {n.who} · <time dateTime={n.date}>{day(n.date)}</time>
          {n.time && ` · ${n.time}`}
          {n.back && <span className="note-back">Came back</span>}
        </p>
        {n.words && <blockquote className="display text-[17px] leading-snug">“{n.words}”</blockquote>}
        {n.summary && <p className="text-[14px] leading-snug">{n.summary}</p>}
        {n.proof?.map((file) => (
          // Photo proof: the message as it arrived.
          <a key={file} href={`/progress/${file}`} className="block overflow-hidden rounded-xl ring-1 ring-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/progress/${file}`} alt={`Photo of what ${n.who} wrote`} loading="lazy" className="w-full" />
          </a>
        ))}
        <p className="text-[14px] leading-snug">
          <strong>Fixed: </strong>
          {n.fix}
        </p>
        {n.was && (
          <p className="flex flex-wrap items-center gap-1.5 text-[13px] font-bold">
            <span className="tag-was">{n.was}</span> then <span className="tag-now">{n.now}</span>
          </p>
        )}
        <p className="mt-auto flex flex-wrap gap-x-3 gap-y-1 text-[13px] font-semibold">
          <a href={`${REPO_URL}/releases/tag/${n.tag}`} className="underline underline-offset-2">
            {n.tag} on GitHub ↗
          </a>
          {n.pr && (
            <a href={`${REPO_URL}/pull/${n.pr}/files`} className="underline underline-offset-2">
              The code change ↗
            </a>
          )}
        </p>
      </div>
      {n.shots && <Pair before={n.shots[0]} after={n.shots[1]} what={n.fix} />}
    </li>
  );
}

function KeySection({ k, children }: { k: (typeof KEY)[number]; children: ReactNode }) {
  return (
    <section id={k.id} aria-labelledby={`key-${k.id}`} className="flex scroll-mt-4 flex-col gap-4">
      <h2 id={`key-${k.id}`} className={`key-title candy-frame key-head-${k.id}`}>
        <b>{k.points}</b>
        <span className="display">
          {k.ask}
          <small className="block font-sans text-[13px] font-bold">{k.points} of the 100 points</small>
        </span>
      </h2>
      {children}
      <a href="#marking-key" className="self-start text-[13px] font-semibold underline underline-offset-2">
        ↑ Back to the marking key
      </a>
    </section>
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
        <b>
          {v.tag}
          <small className="block text-[10px] leading-tight font-bold">
            {day(v.date)}
            <br />
            {releaseTime(v.tag)}
          </small>
        </b>
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {who && <img src={who} alt="" width={92} height={92} loading="lazy" className="cane-who" />}
      <article className="card flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 className="display text-2xl font-semibold">
            {v.tag} <span className="text-muted">“{v.name}”</span>
            {latest && <span className="ml-2 rounded-full bg-nice/15 px-2 py-0.5 align-middle font-sans text-[11px] font-bold text-nice-ink">Latest</span>}
          </h2>
          <time dateTime={v.date} className="text-sm font-semibold text-muted">
            {day(v.date)}
            {releaseTime(v.tag) && ` · ${releaseTime(v.tag)}`}
          </time>
        </div>
        <p className="rounded-xl bg-white p-3 text-[15px] ring-1 ring-line">
          <span className={`whose whose-${v.source.split(" ")[0]}`}>{WHOSE[v.source]}</span>
              <strong>What drove it: </strong>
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
        <Link href="/" className="back-home">
          ← Home
        </Link>
        <h1 className="display candy-title text-4xl leading-tight font-bold sm:text-5xl">Progress</h1>
        <p className="text-base text-muted">Every fix links to its release on GitHub. Every picture is a real screenshot.</p>
        {/* Bella. 17 Dec: the video first. then the timeline. then the feedback boxes. */}
        <section id="video" aria-labelledby="video-heading" className="flex scroll-mt-4 flex-col gap-2">
          <h2 id="video-heading" className="display text-2xl font-semibold">
            Before and after in two minutes
          </h2>
          <TesterBrag />
          <video controls preload="none" playsInline poster="/progress/progress-video-poster.jpg" className="aspect-video w-full rounded-2xl border-[3px] border-white bg-black" aria-label="What testers said and what changed. With music. a voice and captions.">
            <source src="/progress/progress-video.mp4" type="video/mp4" />
          </video>
          <FullScreenButton />
        </section>
        <div data-github-card className="card candy-frame mt-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-[17px] leading-snug">
            <strong className="block text-[20px]">Built in the open on GitHub</strong>
            {/* Commits and merged changes are asked from GitHub each hour. */}
            <Suspense fallback={<Totals commits={COMMIT_TOTALS.commits} pullRequests={COMMIT_TOTALS.pullRequests} />}>
              <LiveTotals />
            </Suspense>
          </div>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="chip min-h-12 shrink-0 justify-center border-ink bg-[#1b1b1b] px-5 text-[16px] font-bold text-white no-underline">
            <GitHubMark /> See the code
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
        <ul data-facts className="card grid grid-cols-2 gap-2 text-[14px] sm:grid-cols-4">
          {[
            [NOTES.filter((n) => n.part === "outside").length, "external: outside users", "#part-outside"],
            [NOTES.filter((n) => n.part === "builder").length + KIND.length, "notes from internal testers", "#part-builder"],
            [NOTES.filter((n) => n.part === "own").length, "my own tests", "#part-own"],
            [DAYS, `days. ${day(VERSIONS[VERSIONS.length - 1].date)} to ${day(VERSIONS[0].date)}`, "#versions"],
          ].map(([n, label, href]) => (
            <li key={label}>
              <a href={String(href)} className="flex flex-col no-underline">
                <b className="display text-3xl">{n}</b>
                <span className="font-semibold">{label}</span>
              </a>
            </li>
          ))}
        </ul>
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




      <WhyNumbersDiffer />

      <CameBack />

      <FeedbackSummary />

      {/* The marking key. word for word. and where each answer is (Bella. 17 Dec). */}
      <nav id="marking-key" aria-label="The marking key" data-marking-key className="scroll-mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {KEY.map((k, i) => (
          <a key={k.id} href={`#${k.id}`} className={`key-card key-${k.id}`}>
            <small className="text-[11px] font-bold tracking-wider uppercase">Priority {i + 1}</small>
            <b>{k.points}</b>
            <span>{k.ask}</span>
          </a>
        ))}
      </nav>
      <p className="-mt-4 text-[13px] text-muted">
        The questions are from the{" "}
        <a href={KEY_SOURCE} className="font-semibold underline underline-offset-2">
          official scoring
        </a>
        . Each card jumps to the evidence. The judging is yours.
      </p>


      {/* What changed and what stayed (Bella. 17 Dec). */}
      <section data-changed-kept aria-labelledby="kept-heading" className="card flex flex-col gap-2 text-[16px] leading-snug">
        <h2 id="kept-heading" className="display text-2xl font-semibold">
          Too busy? What I changed and what I kept
        </h2>
        <ul className="flex flex-col gap-2">
          <li>
            <strong>Delia: too much in the tabs.</strong> The buttons that repeated the tabs are gone from Home.
          </li>
          <li>
            <strong>Shane: too many buttons at the top.</strong> Calm view at the top gives four plain buttons.
          </li>
          <li>
            <strong>Kept: the Christmas themes.</strong> Being remembered is part of the scoring and other testers liked them. So they stay as the default.
          </li>
        </ul>
      </section>

      <section id="versions" aria-labelledby="versions-heading" className="flex scroll-mt-4 flex-col gap-4">
        <h2 id="versions-heading" className="display text-2xl font-semibold">
          The timeline. Every version with its day and time and commits
        </h2>
        <Drawer name="timeline" title="🎄 The timeline" open>
        {/* Bella. 17 Dec: a candy cane pole all the way down with ornaments hanging off it. */}
        <div className="cane">
          <span aria-hidden className="cane-hook" />
          {/* Bella. 18 Dec: animated characters on the pole. The Elf chases the Parcel Gremlin up and down and Santa waves from the hook. */}
          <span aria-hidden data-cane-crew className="cane-crew">
            <img src="/art/chatgpt/parcel-gremlin.png" alt="" className="cane-pal cane-gremlin" width={56} height={56} />
            <img src="/art/chatgpt/detective-elf-au.png" alt="" className="cane-pal cane-elf" width={64} height={64} />
          </span>
          <img src="/art/chatgpt/father-christmas.png" alt="" className="cane-santa" width={64} height={64} aria-hidden />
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
        </Drawer>
      </section>

      <KeySection k={KEY[0]}>
        <div className="card grid items-center gap-5 sm:grid-cols-[1fr_auto]">
          <div className="flex flex-col gap-3 text-[16px] leading-snug">
            <p className="display text-2xl leading-tight font-semibold">
              From a start on 12 December to {VERSIONS[0].tag} today.
            </p>
            <ul className="flex flex-col gap-1.5">
              <li>
                <strong>{VERSIONS.length} versions</strong> in {DAYS} days. Each one is a release on GitHub.
              </li>
              <li>
                <strong>{NOTES.length} notes</strong> shown here with what changed. {NOTES.filter((n) => n.part !== "own").length} came from other people.
              </li>
              <li>
                <strong>{CAME_BACK} people came back</strong> and used it again.
              </li>
            </ul>
          </div>
          <Pair before="v1-home" after="now-home" beforeLabel="13 Dec · v1.0.0" afterLabel="Today" what="The home page" />
        </div>
        {PARTS.map((p) => (
          <section key={p.id} aria-labelledby={`part-${p.id}`} data-part={p.id} className={`part part-${p.id}`}>
            <h3 id={`part-${p.id}`} className="display text-xl font-semibold">
              {p.title}
            </h3>
            <p className="text-[14px]">{p.line}</p>
            {p.id === "outside" && (
              <Suspense fallback={null}>
                <WebFormCount />
              </Suspense>
            )}
            <ul className="mt-3 grid gap-4 md:grid-cols-2">
              {NOTES.filter((n) => n.part === p.id).map((n) => (
                <NoteCard key={`${n.who}-${n.fix}`} n={n} />
              ))}
            </ul>
          </section>
        ))}
        <WaitingNotes />
      </KeySection>

      <KeySection k={KEY[1]}>
        <div className="card grid gap-4 md:grid-cols-[1.4fr_1fr]">
          <video controls preload="none" playsInline poster="/progress/demo-home-poster.jpg" className="aspect-video w-full rounded-xl bg-black" aria-label="A demo with music and captions made from clips of this site">
            <source src="/progress/demo-home.mp4" type="video/mp4" />
          </video>
          <FullScreenButton />
          <ul className="flex flex-col gap-2 text-[15px] leading-snug">
            <li>
              <strong>{RIGHT} of {EVAL_ITEMS.length} test messages right.</strong> No real message is stamped NAUGHTY.{" "}
              <Link href="/trust" className="font-semibold underline underline-offset-2">
                See the misses too
              </Link>
            </li>
            <li>
              <strong>Works in iMessage and on the web.</strong> The same Elf answers both.
            </li>
            <li>
              <strong>No login.</strong> Nothing is behind a wall.
            </li>
            <li>
              <Link href="/#scan-top" className="chip mt-1 border-ink bg-[#b3202a] text-[15px] font-bold text-white no-underline">
                Try it now
              </Link>
              {/* The real thing on a real phone (Bella. 17 Dec). */}
              <a href="/progress/demo.mp4" data-real-phone className="chip ml-2 mt-1 border-ink bg-white text-[15px] font-bold text-ink no-underline">
                ▶ Watch it work on a real iPhone
              </a>
            </li>
          </ul>
        </div>
      </KeySection>

      <KeySection k={KEY[2]}>
        <Suspense fallback={<p className="card text-[15px]">Counting.</p>}>
          <UseCountsPanel />
        </Suspense>
        <div className="card flex flex-col gap-2">
          <p className="text-[16px] font-bold">People outside the hackathon who tested it</p>
          <ul className="flex flex-wrap gap-2">
            {OUTSIDE.map((n) => (
              <li key={n}>
                <a href="#part-outside" className="chip border-ink bg-gold/30 text-[15px] font-bold no-underline">
                  🙋 {n}
                </a>
              </li>
            ))}
          </ul>
          <p className="text-[13px] text-muted">Builders are not counted.</p>
        </div>
      </KeySection>

      <KeySection k={KEY[3]}>
        <div className="card flex flex-col gap-3 overflow-hidden">
          <p className="text-[16px] leading-snug">
            <strong>Every country has its own Santa. Elf and villains.</strong> Every scam has a face you remember.
          </p>
          <RememberGrid />
          <Link href="/wall" data-unroll className="btn btn-check w-full justify-center text-center text-[17px] no-underline">
            📜 Unroll the Naughty List
          </Link>
          <p className="text-[15px]">
            The snow. beach and snow globe are Bella&apos;s own paintings.{" "}
            <Link href="/wall" className="font-semibold underline underline-offset-2">
              See the whole Naughty List
            </Link>
          </p>
        </div>
        <details className="card">
          <summary className="cursor-pointer text-[15px] font-bold">Older videos from 13 and 14 December</summary>
          <div className="mt-4 flex flex-col gap-6">
      <section aria-labelledby="journey-heading" className="mx-auto flex w-full max-w-2xl flex-col gap-2">
        <h2 id="journey-heading" className="display text-2xl font-semibold">
          The first day in one minute
        </h2>
        {/* Built from the same screenshots as the list below. No sound, so no captions track is needed. */}
        <video controls preload="none" playsInline poster="/progress/journey-poster.jpg" className="w-full rounded-xl ring-1 ring-line" aria-describedby="journey-about">
          <source src="/progress/journey.mp4" type="video/mp4" />
        </video>
        <FullScreenButton />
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
        <FullScreenButton />
        <p id="demo-about" className="text-[14px] text-muted">
          A silent 45-second screen recording from Bella&apos;s iPhone on 14 December: a screenshot of a fake myGov email goes in, the Elf stamps it NAUGHTY with three reasons and its sources, then the Stop it list is ticked off, including the real FTC report page and the family warning. Trimmed from a longer recording, with her email address blurred.{" "}
          <a href="/progress/demo.mp4" className="font-semibold underline underline-offset-4">
            Open the video on its own
          </a>
        </p>
      </section>
          </div>
        </details>
      </KeySection>

    </main>
  );
}
