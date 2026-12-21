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
import { ElfScene3D } from "./ElfScene3D";
import { ElfHelper } from "./ElfHelper";
import { ScoreBars } from "./ScoreBars";
import { heist } from "@/lib/heist";
import { ScamOrReal } from "./ScamOrReal";
import { Proof } from "./Proof";
import { chatBubbles, nextLast, type Bubble } from "@/lib/webchat";
import { noteHurt } from "@/lib/joke-mood";
import { AgentTrace } from "./AgentTrace";
import { Reasoning } from "./Reasoning";
import { ChatText } from "./ChatText";
import { CheckTheElf } from "./CheckTheElf";
import { effectiveCountry } from "./CountryPill";
import { HowItWorksSheet } from "./HowItWorksSheet";

type Row = { id: number; me?: string; bubbles?: Bubble[]; result?: CheckResult };
const FOGGED = "My magnifying glass fogged up. Send it again?";

// After the answer: the villain snatches and is netted. or a friendly delivery for a NICE.
function Heist({ result }: { result?: CheckResult }) {
  if (!result) return null;
  if (result.verdict === "NICE") return <ElfScene3D scene="deliver" caption="Looks like an honest delivery." />;
  if (result.verdict === "NOT_SURE") return <ElfScene3D scene="desk" caption="Not sure yet. Check with them another way." />;
  const h = heist(result);
  return <ElfScene3D scene="snatch" loot={h.loot} sneak={h.sneak} colour={h.colour} caption={`${h.who} tried to snatch your ${h.what}. Caught in the net!`} />;
}

// The same number as the START link. With a message it opens Messages with that message ready to send.
export function forwardLink(sms: string, message?: string): string {
  const number = sms.replace(/\?.*$/, "");
  const text = (message ?? "").trim().slice(0, 600);
  return text ? `${number}?&body=${encodeURIComponent(text)}` : number;
}

export function AskElfPanel({ sms, onClose }: { sms?: string; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const id = useRef(0);
  const [text, setText] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  // the last thing you sent in this window, so it can be forwarded to the Elf in one tap
  const lastMessage = [...rows].reverse().find((r) => r.me && !r.me.startsWith("data:"))?.me;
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
      if (result.command === "PAID" || result.command === "BANK") noteHurt();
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
            Step by step help
          </h2>
          <button type="button" aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full text-2xl leading-none" onClick={() => box.current?.close()}>
            ×
          </button>
        </div>
        {/* Linq is the product (Bella. 18 Dec). This window is extra help. */}
        <div data-linq-hero className="rounded-2xl bg-[#1f7aec] p-3 text-white">
          <p className="text-[12px] font-bold tracking-wider uppercase">The Elf lives in iMessage. Powered by Linq</p>
          {sms ? (
            <a href={sms} data-panel-imessage className="mt-1.5 flex min-h-14 w-full items-center justify-center rounded-full bg-white text-[18px] font-bold text-[#0b4ea2] no-underline">
              💬 Text the Elf on iMessage
            </a>
          ) : (
            <p className="mt-1 text-[16px] font-bold">Text START to the Elf from your iPhone.</p>
          )}
          {/* A direct forward: opens Messages to the Elf with your message already in it (Bella. 20 Dec). Nothing is sent until you press send in Messages. */}
          {sms && (
            <a href={forwardLink(sms, lastMessage)} data-panel-forward className="mt-2 flex min-h-12 w-full items-center justify-center rounded-full bg-[#0b3f8a] px-3 text-center text-[16px] font-bold text-white no-underline">
              ➡️ {lastMessage ? "Forward this message to the Elf" : "Forward a message to the Elf"}
            </a>
          )}
          <p className="mt-1.5 text-[13px] leading-snug">Forward the weird message and finish it there: reply 1 to report. 2 for the real number. 3 to warn family. BLOCK to block. The window below is extra help for peace of mind.</p>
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
        {busy && <ol data-agents className="grid grid-cols-5 gap-1">
          {ELF_AGENTS.map((a, i) => (
            <li key={a.id} title={a.does} className={`agent-chip ${i < lit ? "agent-lit" : ""} ${busy && i === lit - 1 ? "agent-now" : ""}`}>
              <span aria-hidden className="agent-dot" style={{ backgroundImage: `url(${characterArt(a.face)})` }}>
                <i>{i < lit ? "✓" : i + 1}</i>
              </span>
              <span>{a.name}</span>
              <span className="sr-only">: {a.does}</span>
            </li>
          ))}
        </ol>}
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
        {busy && <ElfScene3D scene="desk" caption="The Elves are looking closely." />}
        {!busy && <Heist result={rows.findLast((r) => r.result)?.result} />}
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
                {r.result && <ElfHelper key={r.id} result={r.result} />}
                {r.result && (
                  <details data-working className="w-full rounded-2xl bg-white p-3 ring-1 ring-[#ead9b4]">
                    <summary className="min-h-9 cursor-pointer text-[15px] font-bold">How the Elves decided</summary>
                    <div className="mt-2 flex flex-col gap-3">
                      {r.result.score && <ScoreBars score={r.result.score} />}
                      <Reasoning result={r.result} />
                      <AgentTrace result={r.result} />
                      {r.result.verdict !== "NICE" && <ScamOrReal result={r.result} />}
                      <Proof result={r.result} />
                      <CheckTheElf result={r.result} onFeedback={() => box.current?.close()} />
                    </div>
                  </details>
                )}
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
        {!rows.length && <ElfHelper />}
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
          <textarea id="ask-elf-text" value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={MESSAGE_MAX} placeholder="No iPhone? Paste the message here" className="w-full resize-none rounded-2xl border border-[#dcc99c] bg-white p-3 text-[16px]" />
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
            <button type="submit" disabled={busy} className="min-h-12 w-full rounded-full bg-[#1b1b1b] px-4 text-[16px] font-bold text-white disabled:opacity-60">
              No iPhone? Check it here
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
