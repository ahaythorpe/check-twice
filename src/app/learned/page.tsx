// /learned: the version timeline. Each version shows what shipped and the note
// that caused it. Static: the data lives in src/lib/learned.ts.
import type { Metadata } from "next";
import Link from "next/link";
import { REPO_URL, VERSIONS } from "@/lib/learned";

export const metadata: Metadata = {
  title: "What we learned · Check Twice",
  description: "Every Check Twice version, what shipped and the tester note that caused it.",
};

const DAY = new Intl.DateTimeFormat("en-AU", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
export const day = (iso: string) => DAY.format(new Date(`${iso}T00:00:00Z`));

export default function Learned() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-5 py-8 sm:py-14">
      <header className="flex flex-col gap-2">
        <Link href="/" className="text-sm font-semibold tracking-wide text-muted uppercase hover:text-evergreen">
          ← Check Twice
        </Link>
        <h1 className="display text-4xl leading-tight font-extrabold text-balance sm:text-5xl">What we learned</h1>
        <p className="text-base text-muted">
          One version a day. Each one ships because of something a real person said, and their words go here.
        </p>
      </header>

      <section aria-labelledby="versions-heading" className="flex flex-col gap-4">
        <h2 id="versions-heading" className="display text-2xl font-semibold">
          Versions
        </h2>
        <ol className="flex flex-col gap-4">
          {VERSIONS.map((v) => (
            <li key={v.tag} className="card flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 className="display text-xl font-semibold">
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
              <p className="rounded-xl bg-snow p-3 text-[15px]">
                <strong>What drove it ({v.source}): </strong>
                {v.drivenBy}
              </p>
              <a href={`${REPO_URL}/releases/tag/${v.tag}`} className="text-sm font-semibold underline underline-offset-4">
                Release notes for {v.tag}
              </a>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
