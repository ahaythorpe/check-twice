"use client";
// The result, as the Naughty or Nice list: a parchment scroll that unfurls down,
// with the reasons writing themselves in one by one.
// The seal stamps REJECT, APPROVE or NOT SURE, then the message
// with its red-flag words highlighted and numbered, the three matching "Why"
// rows, and which Scam Squad villain uses the trick. Each verdict has a word and
// an icon, never colour alone. NICE never says "safe".
import { NERD_ELF_SRC } from "@/lib/art";
import { useState } from "react";
import { bibliography } from "@/lib/country";
import { motion, useAnimationControls, useReducedMotion } from "motion/react";
import type { CheckResult, Verdict } from "@/lib/brain";
import { highlight } from "@/lib/highlight";
import { SealStamp } from "./SealStamp";
import { StopIt } from "./StopIt";

export const VERDICT_STYLE: Record<
  Verdict,
  { stamp: string; ink: string; mark: string; headline: string }
> = {
  NAUGHTY: {
    stamp: "REJECT: NAUGHTY",
    ink: "text-naughty",
    mark: "bg-naughty/15 decoration-naughty",
    headline: "This is a scam. Don't click, don't pay.",
  },
  NOT_SURE: {
    stamp: "NOT SURE",
    ink: "text-unsure-ink",
    mark: "bg-unsure/25 decoration-unsure-ink",
    headline: "Can't tell. If in doubt, don't. Here's how to check.",
  },
  NICE: {
    stamp: "APPROVE: NICE",
    ink: "text-nice-ink",
    mark: "bg-nice/15 decoration-nice-ink",
    headline: "No red flags found. Still check in the official app.",
  },
};

function Badge({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-grid size-5 shrink-0 place-items-center rounded-full bg-ink text-[11px] font-bold text-white ${className}`}
    >
      {n}
    </span>
  );
}

export function VerdictCard({
  result,
  message,
  onAnswer,
}: {
  result: CheckResult;
  message?: string;
  // Given on the scan page: answers "Do you know who sent this?" and stamps the verdict again.
  onAnswer?: (answer: "KNOWN" | "UNKNOWN") => void;
}) {
  const [shrug, setShrug] = useState(false);
  const s = VERDICT_STYLE[result.verdict];
  const flags = result.flags?.length
    ? result.flags
    : result.reasons.map((reason, i) => ({
        n: (i + 1) as 1 | 2 | 3,
        reason,
        quote: undefined,
      }));
  const pieces = message ? highlight(message, flags) : [];
  const biblio = bibliography(flags as Parameters<typeof bibliography>[0]);
  const flagged = pieces.some((p) => p.n);
  const calm = useReducedMotion();
  const paper = useAnimationControls();
  // As the seal lands: the page gives a small thud, and a NICE verdict gets confetti.
  function thud() {
    paper.start({
      y: [0, 6, -3, 0],
      transition: { duration: 0.28, ease: "easeOut" },
    });
    if (result.verdict !== "NICE") return;
    import("canvas-confetti")
      .then(({ default: confetti }) =>
        confetti({
          particleCount: 70,
          spread: 70,
          startVelocity: 32,
          origin: { y: 0.55 },
          colors: ["#1e8e5a", "#f2c14e", "#faf7f2"],
          disableForReducedMotion: true,
        }),
      )
      .catch(() => undefined);
  }
  return (
    <motion.article
      key={result.reply}
      className="scroll text-left"
      aria-live="polite"
      // Unfurl from the top rod down (0.7 s). Reduced motion: it is simply there.
      initial={calm ? false : { clipPath: "inset(-10px -14px 100% -14px)" }}
      animate={{ clipPath: "inset(-10px -14px -24px -14px)" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <span aria-hidden className="scroll-rod" />
      <motion.div className="scroll-paper flex flex-col gap-3" animate={paper}>
        <p className="text-center text-[11px] font-bold tracking-[0.25em] text-[#7a5a2b] uppercase">
          The Naughty or Nice List
        </p>
        <div data-guide="stamp" className="flex scroll-mt-24 items-center gap-4">
          <SealStamp
            key={result.reply}
            verdict={result.verdict}
            size={96}
            delay={0.45}
            onImpact={thud}
          />
          <div>
            <p className={`text-sm font-extrabold tracking-wide ${s.ink}`}>
              {s.stamp}
            </p>
            <h3 className="display text-xl leading-tight font-semibold">
              {s.headline}
            </h3>
          </div>
        </div>

        {flagged && (
          <blockquote className="rounded-xl bg-white/60 p-3 text-[15px] leading-relaxed ring-1 ring-[#d9c08a]">
            <span className="sr-only">
              The message, with the red flags marked:{" "}
            </span>
            {pieces.map((p, i) =>
              p.n ? (
                <mark
                  key={i}
                  className={`rounded px-0.5 font-semibold text-ink underline decoration-2 underline-offset-2 ${s.mark}`}
                >
                  {p.text}
                  <Badge n={p.n} className="ml-1 align-text-top" />
                  <span className="sr-only"> (red flag {p.n})</span>
                </mark>
              ) : (
                <span key={i}>{p.text}</span>
              ),
            )}
          </blockquote>
        )}

        <div data-guide="why" className="scroll-mt-24">
          <h4 className="mb-1.5 text-xs font-bold tracking-wider text-muted uppercase">
            Why
          </h4>
          <ol className="flex flex-col gap-1.5 text-[15px]">
            {flags.map((f, i) => (
              // Each reason writes in from left to right, one after the other.
              <motion.li
                key={f.reason}
                className="flex items-start gap-2"
                initial={
                  calm ? false : { clipPath: "inset(0 100% 0 0)", opacity: 0.4 }
                }
                animate={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
                transition={{
                  duration: 0.5,
                  ease: "easeOut",
                  delay: 0.75 + i * 0.4,
                }}
              >
                <Badge n={f.n} className="mt-0.5" />
                <span className="display text-[16px] leading-snug">
                  {f.reason}
                  {/* Who names this warning sign (data/red-flags.json). */}
                  {"source" in f && f.source && (
                    <a
                      href={biblio.of[i] ? `#source-${biblio.of[i]}` : undefined}
                      data-cite={biblio.of[i]}
                      className="ml-1.5 rounded-full bg-ink/10 px-1.5 py-0.5 align-middle font-sans text-[11px] font-bold whitespace-nowrap text-ink no-underline"
                    >
                      {f.source}
                      {biblio.of[i] ? <span aria-label={`source ${biblio.of[i]}`}> [{biblio.of[i]}]</span> : null}
                    </a>
                  )}
                </span>
              </motion.li>
            ))}
          </ol>
          {biblio.cites.length > 0 && (
            // Nerd Elf's sources: every reason above points at the official page that says so.
            <details data-sources className="mt-3 rounded-xl bg-white/70 px-3 py-2 ring-1 ring-line" open>
              <summary className="flex cursor-pointer items-center gap-2 text-[14px] font-bold">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={NERD_ELF_SRC} alt="" width={40} height={40} data-nerd-elf className="size-10 rounded-full bg-nice-ink/10 object-cover object-top" />
                Nerd Elf&apos;s sources
              </summary>
              <ol className="mt-1.5 flex flex-col gap-1.5 text-[13px] leading-snug">
                {biblio.cites.map((c) => (
                  <li key={c.n} id={`source-${c.n}`} className="flex gap-1.5">
                    <span className="font-bold">[{c.n}]</span>
                    <span>
                      <a href={c.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                        {c.source}: {c.title}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                      {c.says && <span className="block text-muted">{c.says}</span>}
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-1.5 text-[12px] text-muted">The Elf only flags warning signs an official body has published. Tap a source to read it yourself.</p>
            </details>
          )}
        </div>

        {result.followup && (
          <p data-followup role="status" className="rounded-xl bg-white/80 px-3 py-2 text-[15px] font-semibold ring-1 ring-line">
            {result.followup}
          </p>
        )}
        {result.verdict === "NOT_SURE" && result.ask && (
          // Never a shrug: what would change the verdict, and the one question that settles it.
          <section data-ask aria-labelledby="ask-heading" className="flex flex-col gap-2 rounded-xl bg-white/80 px-3 py-2.5 ring-1 ring-line">
            {result.change && <p className="text-[14px] text-muted">{result.change}</p>}
            {onAnswer && (
              <>
                <h3 id="ask-heading" className="text-[16px] font-bold">
                  <span aria-hidden>🤔</span> {result.ask}
                </h3>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="chip bg-white" onClick={() => onAnswer("KNOWN")}>
                    Yes
                  </button>
                  <button type="button" className="chip bg-white" onClick={() => onAnswer("UNKNOWN")}>
                    No
                  </button>
                  <button type="button" className="chip bg-white" aria-pressed={shrug} onClick={() => setShrug(true)}>
                    Not sure
                  </button>
                </div>
                {shrug && (
                  <p role="status" className="text-[14px]">
                    Then find out before you do anything it asks: call or message them on a number you already have, not this one.
                  </p>
                )}
              </>
            )}
          </section>
        )}

        {result.villain && (
          // The villain slides in from the side, caught: sticker, excuse, and the gold CAUGHT ONE seal.
          <motion.div
            className="relative flex items-end gap-2 self-start"
            initial={calm ? false : { x: "115%", rotate: 14, opacity: 0 }}
            animate={{ x: 0, rotate: -2, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 17,
              delay: calm ? 0 : 2,
            }}
          >
            {result.villain.sticker && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/art/sticker/${result.villain.sticker}`}
                alt={`${result.villain.name}, caught`}
                width={72}
                height={72}
                className="size-[72px] shrink-0 drop-shadow-[0_3px_4px_rgb(0_0_0/0.35)]"
              />
            )}
            <p className="rounded-xl border-2 border-ink bg-gold py-1.5 pr-12 pl-3 text-sm font-bold text-ink shadow-[3px_3px_0_var(--ink)]">
              <span className="mr-1.5 rounded bg-naughty px-1.5 py-0.5 text-[10px] tracking-wider text-white uppercase">
                Caught
              </span>
              {result.villain.trick}
              {result.villain.excuse && (
                <span className="block text-xs font-medium italic">
                  {result.villain.name}: “{result.villain.excuse}”
                </span>
              )}
            </p>
            <motion.img
              aria-hidden
              src="/art/web/seal-caught-one.webp"
              alt=""
              width={56}
              height={56}
              className="absolute -top-4 -right-4 size-14 drop-shadow-[0_3px_4px_rgb(0_0_0/0.35)]"
              initial={calm ? false : { scale: 0, rotate: -40 }}
              animate={{ scale: 1, rotate: 10 }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 12,
                delay: calm ? 0 : 2.35,
              }}
            />
          </motion.div>
        )}

        {result.verdict === "NICE" ? (
          <p className="rounded-xl bg-white/60 p-3 text-[15px] ring-1 ring-[#d9c08a]">
            <strong>What to do now: </strong>
            {result.next_step}
          </p>
        ) : (
          <StopIt key={result.reply} result={result} />
        )}
      </motion.div>
      <span aria-hidden className="scroll-rod" />
    </motion.article>
  );
}
