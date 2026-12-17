"use client";
// The Ask the Elf panel: five Elf agents light up while your message is checked
// and the answer lands as chat bubbles. Same brain. same words and the same 1 2 3
// BLOCK replies as iMessage. A native dialog keeps the focus inside and Esc closes it.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ELF_AGENTS } from "@/lib/agent-trace";
import { askBrain } from "@/lib/ask-brain";
import type { CheckContext, CheckResult } from "@/lib/brain";
import { characterArt } from "@/lib/art";
import { browserCountry } from "@/lib/country";
import { samplesFor } from "@/lib/samples";
import { HELLO, HELLO_LINES } from "@/lib/elf-hello";
import { isVerdict, QUICK_REPLIES } from "@/lib/elf-replies";
import { MESSAGE_MAX } from "@/lib/limits";
import { planId } from "@/lib/plan-progress";
import { ElfPlan } from "./ElfPlan";
import { LightTree } from "./LightTree";
import { ScamOrReal } from "./ScamOrReal";
import { Proof } from "./Proof";
import { StopIt } from "./StopIt";
import { chatBubbles, nextLast, type Bubble } from "@/lib/webchat";
import { AgentTrace } from "./AgentTrace";
import { Reasoning } from "./Reasoning";
import { ChatText } from "./ChatText";
import { CheckTheElf } from "./CheckTheElf";
import { effectiveCountry } from "./CountryPill";
import { HowItWorksSheet } from "./HowItWorksSheet";

type Row = { id: number; me?: string; bubbles?: Bubble[]; result?: CheckResult };
const FOGGED = "My magnifying glass fogged up. Send it again?";

export function AskElfPanel({ sms, onClose }: { sms?: string; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const id = useRef(0);
  const [text, setText] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [last, setLast] = useState<CheckContext["last"]>();
  const [lit, setLit] = useState(0); // how many agents have had their turn
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const d = box.current;
    if (d && !d.open) d.showModal();
  }, []);
  useEffect(() => {
    if (rows.length) end.current?.scrollIntoView({ block: "nearest" });
  }, [rows, busy]);

  async function ask(words: string) {
    const message = words.trim().slice(0, MESSAGE_MAX);
    if (!message || busy) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setText("");
    setBusy(true);
    setRows((r) => [...r, { id: ++id.current, me: message }]);
    setLit(calm ? ELF_AGENTS.length : 1);
    const lights = calm ? 0 : window.setInterval(() => setLit((n) => Math.min(n + 1, ELF_AGENTS.length - 1)), 750); // slow enough to watch each Elf
    try {
      const [result] = await Promise.all([
        askBrain({ text: message, ...(last ? { last } : {}), country: effectiveCountry(), hint: browserCountry() }),
        new Promise((done) => setTimeout(done, calm ? 0 : 3600)),
      ]);
      setRows((r) => [...r, { id: ++id.current, bubbles: chatBubbles(result), ...(isVerdict(result) && !result.command ? { result } : {}) }]);
      setLast((before) => nextLast(result, before));
    } catch (e) {
      setRows((r) => [...r, { id: ++id.current, bubbles: [{ kind: "text", text: e instanceof Error && e.message ? e.message : FOGGED }] }]);
    }
    window.clearInterval(lights);
    setLit(ELF_AGENTS.length);
    setBusy(false);
  }

  return (
    <dialog ref={box} data-ask-panel aria-labelledby="ask-elf-title" className="ask-panel" onClose={(e) => e.target === box.current && onClose()} onClick={(e) => e.target === box.current && box.current?.close()}>
      <div className="ask-panel-body">
        <div className="flex items-start justify-between gap-3">
          <h2 id="ask-elf-title" className="display text-[1.35rem] leading-tight font-bold">
            Five Elves check every message
          </h2>
          <button type="button" aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full text-2xl leading-none" onClick={() => box.current?.close()}>
            ×
          </button>
        </div>
        {!rows.length && (
          // The introduction. It makes room as soon as you send something.
          <div data-elf-intro className="elf-intro">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/art/web/elf-detective.webp" alt="The Elf with a magnifying glass" width={110} height={150} className="elf-intro-pic" />
            <div className="elf-intro-words">
              <p className="display text-[1.2rem] leading-tight font-bold">{HELLO}</p>
              {HELLO_LINES.map((l, i) => (
                <p key={l} style={{ animationDelay: `${0.5 + i * 0.7}s` }}>
                  {l}
                </p>
              ))}
            </div>
          </div>
        )}
        <ol data-agents className="grid grid-cols-5 gap-1">
          {ELF_AGENTS.map((a, i) => (
            <li key={a.id} title={a.does} className={`agent-chip ${i < lit ? "agent-lit" : ""} ${busy && i === lit - 1 ? "agent-now" : ""}`}>
              <span aria-hidden className="agent-dot" style={{ backgroundImage: `url(${characterArt(a.face)})` }}>
                <i>{i < lit ? "✓" : i + 1}</i>
              </span>
              <span>{a.name}</span>
              <span className="sr-only">: {a.does}</span>
            </li>
          ))}
        </ol>
        {busy && lit > 0 && (
          // The Elf who is working right now. big. with its job.
          <div data-elf-now aria-live="polite" className="flex items-center gap-3 rounded-2xl bg-[#fff1c9] p-3 ring-2 ring-gold">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={lit} src={characterArt(ELF_AGENTS[lit - 1].face)} alt="" width={84} height={84} className="animate-pop size-20 shrink-0 object-contain" />
            <p className="text-[16px] leading-relaxed">
              <b className="block text-[18px]">{ELF_AGENTS[lit - 1].name}</b>
              {ELF_AGENTS[lit - 1].does}
            </p>
          </div>
        )}
        {(busy || rows.length > 0) && <LightTree level={lit} />}
        <div role="log" aria-live="polite" className="flex flex-col gap-2 text-[15px] leading-snug">
          {rows.map((r) =>
            r.me !== undefined ? (
              <p key={r.id} className="max-w-[88%] self-end rounded-2xl bg-[#1f3a2d] px-3 py-2 break-words whitespace-pre-wrap text-white">
                {r.me}
              </p>
            ) : (
              <div key={r.id} className="flex max-w-[94%] flex-col items-start gap-2 self-start">
                {r.bubbles?.map((b, i) =>
                  b.kind === "text" ? (
                    <p key={i} className="rounded-2xl bg-white px-3 py-2 break-words whitespace-pre-wrap ring-1 ring-[#ead9b4]">
                      <ChatText text={b.text} />
                    </p>
                  ) : (
                    // The clean still seal. the same picture iMessage gets.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={b.src.replace("/art/gif/", "/art/chat/").replace(".gif", ".png")} alt={b.alt} width={88} height={88} className="size-[5.5rem] object-contain" />
                  ),
                )}
                {r.result && (
                  <div className="w-full rounded-2xl bg-[#fff1c9] p-3 ring-1 ring-gold">
                    <p className="mb-1.5 text-[14px] font-bold">How we decided</p>
                    <Reasoning result={r.result} />
                  </div>
                )}
                {r.result && <AgentTrace result={r.result} />}
                {r.result && r.result.verdict !== "NICE" && <ScamOrReal result={r.result} />}
                {r.result && <Proof result={r.result} />}
                {r.result && r.result.verdict !== "NICE" && (
                  // The team does not stop at the answer: it takes you through it one step at a time (Bella. 17 Dec).
                  <div className="flex w-full flex-col gap-2">
                    <ElfPlan result={r.result} id={planId(r.result.reply)} autoStart />
                    <details className="rounded-xl bg-white px-3 py-2 ring-1 ring-[#ead9b4]">
                      <summary className="cursor-pointer text-[14px] font-bold">The whole Stop it list</summary>
                      <StopIt result={r.result} id={planId(r.result.reply)} />
                    </details>
                  </div>
                )}
                {r.result && <CheckTheElf result={r.result} onFeedback={() => box.current?.close()} />}
              </div>
            ),
          )}
          {busy && (
            <p role="status" className="text-[13px] font-semibold text-[#5b4a2c]">
              The Elves are checking.
            </p>
          )}
          <div ref={end} />
        </div>
        {last && last.verdict !== "NICE" && !busy && (
          <div role="group" aria-label="Quick replies" className="flex flex-wrap gap-1.5">
            {QUICK_REPLIES.filter((q) => q.send !== "DEMO").map((q) => (
              <button key={q.send} type="button" className="gift-tag min-h-11 border-[1.5px] border-[#1c5a43] bg-white px-2.5 text-[13px] font-semibold text-[#1c5a43]" onClick={() => ask(q.send)}>
                {q.label}
              </button>
            ))}
          </div>
        )}
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void ask(text);
          }}
        >
          <label htmlFor="ask-elf-text" className="sr-only">
            Paste the message or ask the Elf
          </label>
          <textarea id="ask-elf-text" value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={MESSAGE_MAX} placeholder="Paste the message or ask the Elf" className="w-full resize-none rounded-2xl border border-[#dcc99c] bg-white p-3 text-[16px]" />
          {!rows.length && (
            // Common scams to try. The first is the parcel text.
            <div role="group" aria-label="Common examples" className="flex flex-col gap-2">
              <p className="text-[14px] font-bold">Try a common one:</p>
              <div className="flex flex-wrap gap-2">
                {samplesFor(effectiveCountry()).slice(0, 5).map((x, n) => (
                  <button key={x.label} type="button" {...(n === 0 ? { "data-show-me": true } : {})} disabled={busy} className="min-h-11 rounded-full border-2 border-[#1b1b1b] bg-white px-4 text-[15px] font-bold" onClick={() => void ask(x.text)}>
                    {x.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {/* The two ways to check sit together: here or in Messages. */}
          <div className="flex flex-col gap-2">
            {sms && (
              // Linq is the hero: the real message in Messages comes first.
              <a href={sms} data-panel-imessage className="flex min-h-14 w-full flex-col items-center justify-center rounded-full bg-[#b3202a] px-4 text-center leading-tight text-white no-underline shadow-[0_4px_0_#6d0f16]">
                <span className="text-[18px] font-bold">Text it to the Elf</span>
                <span className="text-[12px] font-semibold">Got an iPhone? iMessage by Linq</span>
              </a>
            )}
            <button type="submit" disabled={busy} className="min-h-12 w-full rounded-full bg-[#1b1b1b] px-4 text-[16px] font-bold text-white disabled:opacity-60">
              {sms ? "No iPhone? Check it here" : "Check it"}
            </button>
          </div>
        </form>
        <p className="flex flex-wrap justify-center gap-2">
          <HowItWorksSheet className="min-h-11 flex-1 rounded-full border-2 border-[#1b1b1b] bg-white px-4 text-[15px] font-bold" />
          <Link href="/chat" className="flex min-h-11 flex-1 items-center justify-center rounded-full border-2 border-[#1b1b1b] bg-white px-4 text-[15px] font-bold no-underline" onClick={() => box.current?.close()}>
            Open full chat
          </Link>
        </p>
      </div>
    </dialog>
  );
}
