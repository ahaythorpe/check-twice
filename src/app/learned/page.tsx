// /learned: the version timeline. Each version shows what shipped and the note
// that caused it. Static: the data lives in src/lib/learned.ts.
import { saidChanged } from "@/lib/said-changed";
import { FeedbackForm } from "@/components/FeedbackForm";
import { FeedbackLog } from "@/components/FeedbackLog";
import { Suspense } from "react";
import { Drawer } from "@/components/Drawer";
import { TopTabs } from "@/components/ThemeSwitcher";
import type { Metadata } from "next";
import Link from "next/link";
import { REPO_URL, VERSIONS, day } from "@/lib/learned";
import { NOTES } from "@/lib/story";
import { CameBack } from "@/components/CameBack";
import { FeedbackSummary } from "@/components/FeedbackSummary";
import { FullScreenButton } from "@/components/FullScreenButton";
import { WaitingNotes } from "@/components/WaitingNotes";
import { VersionLinks } from "@/components/VersionLinks";
import { SnowDayScene } from "@/components/HeroScene";
import { characterArt } from "@/lib/art";

export const metadata: Metadata = {
  title: "Feedback · Check Twice",
  description: "Every Check Twice version, what shipped and the tester note that caused it.",
};

const FRIENDS = ["santa", "postie-elf", "bin-chicken", "nerd-elf", "porch-pirate", "sheriff-elf", "card-shark", "globe-elf"];

const CARDS = saidChanged();

export default function Learned() {
  return (
    <main className="on-snow mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-5 py-8 sm:py-14">
      <SnowDayScene />
      <TopTabs current="/learned" />
      <header className="flex flex-col gap-2">
        <Link href="/" className="back-home">
          ← Home
        </Link>
        <h1 className="display candy-title text-4xl leading-tight font-bold sm:text-5xl">Feedback</h1>
        <p className="text-base text-muted">
          What people told us and what we learned. Each version ships because of something a real person said, and their words go here.
        </p>
      </header>

      {/* The same form as on Home, here too: people look for it under Feedback (Bella. 21 Dec). */}
      <div data-learned-form className="flex flex-col items-center gap-3">
        <FeedbackForm />
        <Suspense fallback={null}>
          <FeedbackLog />
        </Suspense>
      </div>

      <CameBack />

      <FeedbackSummary />

      <section aria-labelledby="learned-demo-heading" className="flex flex-col gap-3">
        <h2 id="learned-demo-heading" className="display text-2xl font-semibold">
          Watch it work on a real phone
        </h2>
        <p className="text-[15px]">
          Every note below changed something. This is the thing they changed, running on Bella&apos;s own iPhone. Not a mock-up and not a slideshow.
        </p>
        {/* Bella's own iPhone screen recording, the same file /progress shows. Silent, so no captions track is needed. */}
        <video controls preload="none" playsInline poster="/progress/demo-poster.jpg" className="mx-auto w-full max-w-xs rounded-xl ring-1 ring-line" aria-describedby="learned-demo-about">
          <source src="/progress/demo.mp4" type="video/mp4" />
        </video>
        <FullScreenButton />
        <ol className="list-decimal space-y-1 pl-5 text-[15px]">
          <li>A screenshot of a fake myGov email goes in. No typing, no login, no app.</li>
          <li>The Elf stamps it NAUGHTY and gives three reasons, each quoted from the message with the official source behind it.</li>
          <li>The Stop it list is ticked off one step at a time, including the real FTC report page and the warning to forward to family.</li>
        </ol>
        <p id="learned-demo-about" className="text-[14px] text-muted">
          Silent, 45 seconds, recorded on 14 December and trimmed from a 2 minute 26 second take: her photo library, a notification, other apps, the share sheet and Messages were all cut, and her email address is blurred. Nothing in it is staged.{" "}
          <a href="/progress/demo.mp4" className="font-semibold underline underline-offset-4">
            Open the video on its own
          </a>{" "}
          or read{" "}
          <Link href="/progress" className="font-semibold underline underline-offset-4">
            the whole progress story
          </Link>
          .
        </p>
      </section>

      <Drawer name="versions" title="🎄 Every version">
      <section aria-labelledby="versions-heading" className="flex flex-col gap-4">
        <h2 id="versions-heading" className="display text-2xl font-semibold">
          Versions
        </h2>
        <ol className="flex flex-col gap-4">
          {VERSIONS.map((v) => (
            <li key={v.tag} className="card flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 className="display text-xl font-semibold">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={characterArt(FRIENDS[VERSIONS.indexOf(v) % FRIENDS.length])} alt="" width={52} height={52} loading="lazy" className="mr-2 inline-block size-13 object-contain align-middle" />
                  {v.tag} <span className="text-muted">“{v.name}”</span>
                </h3>
                <time dateTime={v.date} className="text-sm text-muted">
                  {day(v.date)}
                </time>
              </div>
              <ul className="list-disc space-y-1 pl-5 text-[15px]">
                {v.shipped.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <p className="rounded-xl bg-white p-3 text-[15px] ring-1 ring-line">
                <strong>What drove it ({v.source === "peer builder" ? "internal tester" : v.source}): </strong>
                {v.drivenBy}
              </p>
              <VersionLinks tag={v.tag} />
            </li>
          ))}
        </ol>
      </section>
      </Drawer>

      {/* Kind words sit on top of the feedback with the versions (Bella. 18 Dec). */}
      <WaitingNotes />

      <section id="notes" aria-labelledby="notes-heading" className="flex scroll-mt-4 flex-col gap-4">
        <h2 id="notes-heading" className="display text-2xl font-semibold">
          You said, we changed
        </h2>
        <p className="text-[15px] text-muted">
          Notes come from testers and from the feedback form.
        </p>
        {/* A clear ask, not a small link (Bella. 21 Dec). It goes to the form at the top of this page. */}
        <div data-give-feedback className="card flex flex-col items-center gap-3 text-center">
          <p className="text-[17px] font-bold">We want your feedback too. What was confusing? What should the Elf fix?</p>
          <a href="#feedback" className="green-btn no-underline">
            ✍️ Send your feedback
          </a>
        </div>
        {CARDS.length === 0 ? (
          <p className="card text-[15px] text-muted">
            No tester notes yet. Version 1 is going to its first testers now. When someone tells us what confused them, their words and the
            fix land here.
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {CARDS.map((f) => (
              <li key={`${f.who}-${f.words}`} data-said-changed className="card flex flex-col gap-3 text-[15px]">
                <p className="text-sm text-muted">
                  <time dateTime={f.date}>{day(f.date)}</time> · {f.who} ({f.whose})
                </p>
                {/* Two columns (Bella. 18 Dec): their exact words in candy cane lettering, and what we changed. */}
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="said-col said-you">
                    <p className="cane-letters cane-plain" aria-hidden>
                      YOU SAID
                    </p>
                    <blockquote className="display text-lg leading-snug">
                      <span className="sr-only">You said: </span>“{f.words}”
                    </blockquote>
                  </div>
                  <div className="said-col said-we">
                    <p className="cane-letters cane-plain cane-green" aria-hidden>
                      WE CHANGED
                    </p>
                    <p>
                      <span className="sr-only">We changed: </span>
                      {f.change}{" "}
                      <a href={f.pr ? `${REPO_URL}/pull/${f.pr}` : `${REPO_URL}/releases/tag/${f.tag}`} className="font-semibold underline underline-offset-4">
                        {f.pr ? `PR #${f.pr}` : f.tag}
                      </a>
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Every note that changed something. outside people builders and my own tests. */}
      <Drawer name="all-notes" title={`📋 Every note that changed something (${NOTES.length})`}>
      <section data-all-notes aria-labelledby="all-heading" className="card flex flex-col gap-3">
        <h2 id="all-heading" className="sr-only">
          Every note that changed something
        </h2>
        <ul className="flex flex-col gap-2 text-[15px]">
          {[...NOTES].sort((a, b) => b.date.localeCompare(a.date)).map((n) => (
            <li key={`${n.who}-${n.fix}`} className="rounded-xl bg-white p-3 leading-snug ring-1 ring-line">
              <strong>{n.who}</strong> · {day(n.date)} · <a href={`${REPO_URL}/releases/tag/${n.tag}`} className="underline underline-offset-2">{n.tag} ↗</a>
              <span className="block">{n.fix}</span>
            </li>
          ))}
        </ul>
      </section>
      </Drawer>


      <footer className="flex flex-wrap gap-3 border-t border-line pt-5">
        <a href={`${REPO_URL}/pulls?q=is%3Apr+is%3Amerged`} className="green-btn">
          Every merged PR
        </a>
        <a href={`${REPO_URL}/releases`} className="green-btn">
          All releases
        </a>
        <a href={`${REPO_URL}/blob/main/docs/CHECK_LOG.md`} className="green-btn">
          Check log
        </a>
      </footer>
    </main>
  );
}
