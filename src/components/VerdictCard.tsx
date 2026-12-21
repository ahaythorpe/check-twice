"use client";
// The result, as the Naughty or Nice list: a parchment scroll that unfurls down,
// with the reasons writing themselves in one by one.
// The seal stamps REJECT, APPROVE or NOT SURE, then the message
// with its red-flag words highlighted and numbered, the three matching "Why"
// rows, and which Scam Squad villain uses the trick. Each verdict has a word and
// an icon, never colour alone. NICE never says "safe".
import { ChatText } from "./ChatText";
import { NERD_ELF_SRC } from "@/lib/art";
import { VillainCaught } from "./VillainCaught";
import { useId, useState } from "react";
import { bibliography } from "@/lib/country";
import { motion, useAnimationControls, useReducedMotion } from "motion/react";
import { type CheckResult, type Verdict } from "@/lib/brain";
import { highlight } from "@/lib/highlight";
import { planId } from "@/lib/plan-progress";
import { SealStamp } from "./SealStamp";
import { reasonRows, reasonsText } from "@/lib/reasons-inline";
import { CopyReasons } from "@/components/CopyReasons";
import { stopLine } from "@/lib/stop-line";
import { riskSummary } from "@/lib/risk-summary";
import { useMood } from "@/lib/joke-mood";
import { PinnedVerdict } from "./PinnedVerdict";
import { RascalSays } from "./RascalSays";
import { StopIt } from "./StopIt";
import { ElfPlan } from "./ElfPlan";
import { AgentTrace } from "./AgentTrace";
import { DoNow } from "./DoNow";
import { TranslateHelp } from "./TranslateHelp";
import { ElfWorkshop } from "./ElfWorkshop";
import { ScoreBars } from "./ScoreBars";
import { ScoreMeter } from "./ScoreMeter";
import { ScamOrReal } from "./ScamOrReal";
import { VERDICT_EVENT } from "./FloaterScatter";

export const VERDICT_STYLE: Record<
  Verdict,
  { stamp: string; ink: string; mark: string; headline: string }
> = {
  NAUGHTY: {
    stamp: "REJECT: NAUGHTY",
    ink: "text-naughty",
    mark: "bg-naughty/15 decoration-naughty",
    headline: "This is a scam. Don't click. Don't pay.",
  },
  NOT_SURE: {
    stamp: "NOT SURE",
    ink: "text-unsure-ink",
    mark: "bg-unsure/25 decoration-unsure-ink",
    headline: "Can't tell. When in doubt do nothing yet. Here's how to check.",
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
  const mood = useMood();
  const cardId = useId();
  const s = VERDICT_STYLE[result.verdict];
  const stop = stopLine(result);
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
      y: [0, 3, 0], // a 3 px thud, 300 to 480 ms after the stamp starts (motion notes, moment 4)
      transition: { duration: 0.18, ease: "easeOut" },
    });
    // v3.7.0: the floating characters behind the page scatter as the seal lands.
    window.dispatchEvent(new CustomEvent(VERDICT_EVENT, { detail: result.verdict }));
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
      id={cardId}
      className="scroll text-left"
      aria-live="polite"
      // Unfurl from the top rod down (0.7 s). Reduced motion: it is simply there.
      initial={calm ? false : { clipPath: "inset(-10px -14px 100% -14px)" }}
      animate={{ clipPath: "inset(-10px -14px -24px -14px)" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <PinnedVerdict result={result} cardId={cardId} />
      <span aria-hidden className="scroll-rod" />
      <motion.div className="scroll-paper flex flex-col gap-3" animate={paper}>
        {/* The one thing NOT to do. Big. first (a tester. 18 Dec: panicked people need it at the top). */}
        {/* One plain line first: the risk level and how many signs (a tester, 20 Dec). */}
        {(() => {
          const r = riskSummary(result);
          return (
            <div data-risk-summary data-tone={r.tone} className={`risk-summary risk-summary-${r.tone}`}>
              <b data-badge className="risk-badge">{r.badge}</b>
              {/* One headline: the badge, the one thing not to do, then the count. Not the same point three times (a tester, 20 Dec). */}
              {stop && (
                <p data-stop-line data-tone={stop.tone} className={`stop-line ${stop.tone === "stop" ? "stop-line-red" : "stop-line-amber"}`}>
                  {stop.line}
                </p>
              )}
              <span className="risk-line">{r.line}</span>
            </div>
          );
        })()}
        <p data-card-title className="text-center text-[11px] font-bold tracking-[0.25em] text-[#7a5a2b] uppercase">
          The Naughty or Nice List
        </p>
        <div data-guide="stamp" className="flex scroll-mt-24 flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <SealStamp
            key={result.reply}
            verdict={result.verdict}
            size={96}
            delay={0.45}
            onImpact={thud}
          />
          <div className="min-w-[13rem] flex-1">
            <p className={`text-sm font-extrabold tracking-wide ${s.ink}`}>
              {s.stamp}
            </p>
            <h3 className="display text-2xl leading-tight font-bold">
              {s.headline}
            </h3>
            {/* How sure the Elf is and why. so a NOT SURE is never left hanging. */}
            {result.risk && (
              <p data-risk className={`mt-1 text-[14px] leading-snug font-extrabold ${s.ink}`}>
                {result.risk}
              </p>
            )}
            {/* The Elf's own line. Voice only: the advice is the headline above and the steps below. */}
            {result.quip && (
              <p data-quip className="mt-1 text-[14px] leading-snug font-semibold text-muted italic">
                The Elf says: {result.quip}
              </p>
            )}
          </div>
        </div>

        {/* v3.12.0: the safest action comes before the flags. */}
        <DoNow key={`now-${result.reply}`} result={result} />
        <RascalSays key={`rascal-${result.reply}-${result.verdict}`} verdict={result.verdict} villain={result.villain} country={result.cast ?? "AU"} seed={result.reply} message={message} />
        <TranslateHelp key={`tr-${result.reply}`} message={message} />
        {onAnswer && <ElfWorkshop key={`shop-${result.reply}`} result={result} message={message} />}

        {/* The result in a few words (@jammyverse. 18 Dec: "the results page is still quite long"). */}
        {result.verdict !== "NICE" && (
          <section data-in-short aria-labelledby="in-short-heading" className="flex flex-col gap-2 rounded-xl bg-white/80 p-3 ring-1 ring-[#d9c08a]">
            <h4 id="in-short-heading" className="text-xs font-bold tracking-wider text-muted uppercase">
              Why this verdict
            </h4>
            {/* The message again with the risky words marked, open at once so they can be spotted next time (a tester, 20 Dec). */}
            {flagged && (
          <blockquote className="rounded-xl bg-white/60 p-3 text-[15px] leading-relaxed ring-1 ring-[#d9c08a]">
            {/* Say what the marks are (@duc-34. 17 Dec: highlight the exact risky phrases). */}
            <span data-marked-label className="mb-1 block text-xs font-bold tracking-wider text-muted uppercase">
              Your message. Risky words marked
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
            {/* Each reason in plain words, with the exact words from the message, so it can be read out to family. */}
            <ul data-reasons className="flex flex-col gap-2.5 text-[16px] leading-snug">
              {reasonRows(flags).map((r) => (
                <li key={r.label} className="flex items-start gap-2">
                  <Badge n={r.n as 1 | 2 | 3} className="mt-0.5" />
                  <span className="flex flex-col gap-0.5">
                    <span className="font-bold">{r.label}</span>
                    {r.quote && (
                      <span data-reason-quote className="text-[14px] font-semibold text-muted italic">
                        It says: &ldquo;{r.quote}&rdquo;
                      </span>
                    )}
                    {r.why && <span data-reason-why className="text-[14px] text-ink/80">{r.why}</span>}
                  </span>
                </li>
              ))}
            </ul>
            <CopyReasons text={reasonsText(s.headline, reasonRows(flags))} />
            {result.score && <ScoreMeter score={result.score} />}
          </section>
        )}

        {/* Everything else. one tap away. Open for a NICE because it is already short. */}
        <details data-details open={result.verdict === "NICE"} className="rounded-xl bg-white/50 px-3 py-2">
          <summary className="min-h-9 cursor-pointer text-[16px] font-bold">Show the details</summary>
          <div className="mt-2 flex flex-col gap-3">

        {result.verdict !== "NICE" && <ScamOrReal result={result} />}

        <div data-guide="why" className="scroll-mt-24">
          <h4 className="mb-1.5 text-xs font-bold tracking-wider text-muted uppercase">
            Why
          </h4>
          <ol className="flex flex-col gap-1.5 text-[15px]">
            {flags.map((f, i) => (
              // Each reason slides in, one after the other. It used to be wiped in from the left, so a warning
              // caught half way read "Real couriers don't text yo" (@wenfeng. 17 Dec). Words are now always whole.
              <motion.li
                key={f.reason}
                className="flex items-start gap-2"
                initial={
                  calm ? false : { x: -10, opacity: 0.4 }
                }
                animate={{ x: 0, opacity: 1 }}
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
          {/* Extras start shut (a tester. 16 Dec): verdict. what to do and why come first. */}
          <details data-extra className="mt-2 rounded-xl bg-white/70 px-3 py-2">
            <summary className="cursor-pointer text-[14px] font-bold">How the Elf decided</summary>
            {result.score && <ScoreBars score={result.score} />}
            <div className="mt-2">
              <AgentTrace result={result} />
            </div>
          </details>
          {biblio.cites.length > 0 && (
            // Nerd Elf's sources: every reason above points at the official page that says so.
            <details data-sources className="info-ring mt-3 rounded-xl bg-white/70 px-3 py-2">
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
          <p data-followup role="status" className="info-ring rounded-xl bg-white/80 px-3 py-2 text-[15px] font-semibold">
            <ChatText text={result.followup} />
          </p>
        )}
        {result.verdict === "NOT_SURE" && result.ask && (
          // Never a shrug: what would change the verdict, and the one question that settles it.
          <section data-ask aria-labelledby="ask-heading" className="info-ring flex flex-col gap-2 rounded-xl bg-white/80 px-3 py-2.5">
            {result.change && <p className="text-[14px] text-muted">{result.change}</p>}
            {onAnswer && (
              <>
                <h3 id="ask-heading" className="text-[16px] font-bold">
                  {result.ask}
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

        {/* The duel is a joke too: not in Calm view, not with Reduce Motion, and never after someone says they tapped or paid. */}
        {result.villain && mood === "jokes" && <VillainCaught villain={result.villain} calm={Boolean(calm)} country={result.cast ?? "AU"} />}

        {result.verdict !== "NICE" && (
          <details data-more-help className="rounded-xl bg-white/70 px-3 py-2">
            <summary className="cursor-pointer text-[15px] font-bold">Step by step help to stop it</summary>
            <div className="mt-2 flex flex-col gap-3">
              {/* v3.6.3 Elf Guide: the Elf asks two questions then walks you through one step at a time. */}
              <ElfPlan key={`plan-${result.reply}`} result={result} id={planId(result.reply)} />
              <StopIt key={result.reply} result={result} id={planId(result.reply)} />
            </div>
          </details>
        )}
          </div>
        </details>
      </motion.div>
      <span aria-hidden className="scroll-rod" />
    </motion.article>
  );
}
