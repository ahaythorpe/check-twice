// /wall: the Naughty List. Scams the Elf stamped in real iMessage chats this
// week, with no message text and no personal details, plus the latest chat as
// it happened (the same redacted turns as /api/turns). Every number is counted
// from real checks; with none yet, the page says so.
import { TopTabs } from "@/components/ThemeSwitcher";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { StartButton } from "@/components/StartButton";
import { safeWall, type WallEntry } from "@/lib/crowd";
import cast from "../../../data/cast.json";
import { CastParade } from "@/components/CastParade";
import { SnowDayScene } from "@/components/HeroScene";
import { characterArt } from "@/lib/art";
import { lastTurns } from "@/lib/store";
import { safeTurns } from "@/lib/turns";

export const metadata: Metadata = {
  title: "The Naughty List · Naughty or Nice?",
  description: "Scams the Elf caught this week, counted from real checks. No personal details.",
};

const money = (n: number) => `$${n.toLocaleString("en-AU", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function ago(iso: string, now: number): string {
  const mins = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
}

function Row({ e, now }: { e: WallEntry; now: number }) {
  return (
    <li className="flex items-start gap-3 border-b border-line py-2.5 last:border-b-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/web/seal-naughty.webp" alt="" width={36} height={36} className="mt-0.5 size-9 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="display text-[17px] leading-snug font-semibold">
          {cap(e.what)}
          {e.villain && <span className="ml-1.5 rounded-full bg-naughty/10 px-1.5 py-0.5 align-middle font-sans text-[11px] font-bold whitespace-nowrap text-naughty">{e.villain}</span>}
        </p>
        <p className="text-[13px] break-words text-muted">
          {[e.label, e.amount ? `asked for ${money(e.amount)}` : undefined].filter(Boolean).join(" · ") || "No link in this one"}
        </p>
      </div>
      <time dateTime={e.at} className="shrink-0 text-[12px] font-semibold text-muted">
        {ago(e.at, now)}
      </time>
    </li>
  );
}

async function load() {
  await connection(); // always live
  const [wall, turns] = await Promise.all([safeWall(), safeTurns(lastTurns)]);
  return { wall, turns, now: Date.now() };
}

async function Wall() {
  const { wall, turns, now } = await load();
  return (
    <>
      <section aria-label="This week" className="grid w-full grid-cols-2 gap-3">
        <div className="card text-center">
          <p className="display text-4xl font-bold text-naughty">{wall.caughtThisWeek}</p>
          <p className="text-[13px] font-semibold">stamped NAUGHTY this week</p>
        </div>
        <div className="card flex flex-col items-center text-center">
          {/* Bella's Krampus sack beside the money counter. Only real numbers are ever shown here. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/gif/krampus-sack.gif" alt="" width={56} height={56} className="krampus-sack size-14 object-contain" />
          <p className="display text-4xl font-bold">{money(wall.askedThisWeek)}</p>
          <p className="text-[13px] font-semibold">asked for by those scams</p>
        </div>
      </section>
      {wall.caughtThisWeek === 0 && <p className="text-center text-sm text-muted">Counting starts with the first real text. Nothing here is made up.</p>}

      {wall.scamOfDay && (
        <section aria-labelledby="day-heading" className="card w-full border-2 border-gold">
          <h2 id="day-heading" className="text-xs font-bold tracking-wider text-muted uppercase">
            Scam of the day
          </h2>
          <p className="display mt-1 text-2xl font-semibold">{cap(wall.scamOfDay.what)}</p>
          <p className="text-[15px]">
            {wall.scamOfDay.people} people sent the Elf this one today{wall.scamOfDay.label ? ` (${wall.scamOfDay.label})` : ""}. If you get it, don&apos;t tap it. Text it.
          </p>
        </section>
      )}

      <section aria-labelledby="list-heading" className="card w-full">
        <h2 id="list-heading" className="display text-2xl font-semibold">
          Caught lately
        </h2>
        {wall.recent.length ? (
          <ol className="mt-1">
            {wall.recent.map((e) => (
              <Row key={e.at + e.what} e={e} now={now} />
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-[15px]">Nobody on the Naughty List yet. The Scam Squad is as quiet as snow and the Elf does not trust it.</p>
        )}
        <p className="mt-2 text-[12px] text-muted">Links are shown broken up like [.] this so nobody can tap them. No message text or names or numbers are kept here.</p>
      </section>

      <section aria-labelledby="live-heading" className="flex w-full flex-col items-center gap-2">
        <h2 id="live-heading" className="display text-2xl font-semibold">
          Live from iMessage
        </h2>
        <p className="text-center text-sm text-muted">The latest real chat with the Elf. Phone numbers and emails and names are removed.</p>
        <div className="w-full max-w-[21rem] rounded-[2.6rem] bg-[linear-gradient(145deg,#d9dde1,#8d949b_45%,#e8eaed)] p-[5px] shadow-[0_18px_40px_rgb(0_0_0/0.5)]">
          <div className="rounded-[2.3rem] bg-black p-2">
            <div className="flex min-h-[22rem] flex-col gap-2 rounded-[1.9rem] bg-white px-3 pt-9 pb-4 text-ink">
              <span aria-hidden className="mx-auto -mt-6 mb-1 h-5 w-24 rounded-full bg-black" />
              <p className="flex items-center justify-center gap-1.5 text-[12px] font-semibold text-[#5b6b64]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/art/web/elf-detective.webp" alt="" width={24} height={24} className="size-6 rounded-full bg-[#e9f3ee] object-cover" />
                The Elf
              </p>
              {turns.length ? (
                turns.map((t, i) => (
                  <p
                    key={t.at + i}
                    className={`max-w-[82%] px-3 py-2 text-[14px] leading-snug break-words whitespace-pre-line ${t.direction === "in" ? "self-end rounded-[18px_18px_5px_18px] bg-[#0b84fe] text-white" : "self-start rounded-[18px_18px_18px_5px] bg-[#e9e9eb] text-ink"}`}
                  >
                    {t.text.length > 320 ? `${t.text.slice(0, 317)}...` : t.text}
                  </p>
                ))
              ) : (
                <p className="m-auto text-center text-[14px] text-[#5b6b64]">No chats yet and the Elf is polishing the magnifying glass. Be the first: text START.</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function WallPage() {
  return (
    <main className="on-snow mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-5 px-4 py-6 sm:py-12">
      <SnowDayScene />
      <TopTabs current="/wall" />
      <header className="flex w-full flex-col gap-1.5">
        <Link href="/" className="back-home">
          ← Home
        </Link>
        <h1 className="display candy-title text-4xl leading-tight font-bold sm:text-5xl">The Naughty List</h1>
        <p className="text-base text-muted">Scams the Elf stamped in real chats this week. Counted from real checks only.</p>
      </header>
      <section aria-label="Meet the whole cast" className="card w-full">
        <CastParade faces={cast.characters.filter((c) => characterArt(c.slug)).map((c) => ({ slug: c.slug, src: characterArt(c.slug) }))} />
      </section>
      <Suspense fallback={<p className="card w-full text-center text-[15px]">📜 Unrolling the list...</p>}>
        <Wall />
      </Suspense>
      <div className="flex w-full flex-col items-center gap-1.5">
        <StartButton />
        <p className="text-[13px] text-muted">Got a weird text? Forward it to the Elf.</p>
      </div>
    </main>
  );
}
