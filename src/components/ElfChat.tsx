"use client";
// The Elf, as a chat inside an iPhone, for people without one. It talks to the
// same brain as iMessage (POST /api/brain) and sends the same things in the same
// order: the verdict, the seal, then Santa's pick. The conversation lives in
// this tab only and is gone when it closes.
import { saveCountry, savedCountry } from "./CountryPill";
import { localeCountry } from "@/lib/country";
import { useEffect, useRef, useState } from "react";
import type { CheckContext, CheckResult } from "@/lib/brain";
import { SAMPLE_SCAMS } from "@/lib/samples";
import { chatBubbles, nextLast, type Bubble } from "@/lib/webchat";

type Line = Bubble & { id: number; from: "me" | "elf" };
const FOGGED = "My magnifying glass fogged up. Send it again?";
const FOLLOW_UPS = [
  { send: "1", label: "1 · Report" },
  { send: "2", label: "2 · Real number" },
  { send: "3", label: "3 · Warn family" },
  { send: "BLOCK", label: "Block" },
] as const;

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export function ElfChat({ welcome }: { welcome: string }) {
  const [lines, setLines] = useState<Line[]>([{ id: 0, from: "elf", kind: "text", text: welcome }]);
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState("");
  const [last, setLast] = useState<CheckContext["last"]>();
  const nextId = useRef(1);
  const end = useRef<HTMLDivElement>(null);
  const calm = useRef(false);

  useEffect(() => {
    calm.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  // Keep the newest bubble in view, inside the phone only (the page never jumps).
  useEffect(() => {
    const box = end.current?.parentElement;
    box?.scrollTo({ top: box.scrollHeight, behavior: calm.current ? "auto" : "smooth" });
  }, [lines, typing]);

  const add = (from: Line["from"], bubble: Bubble) => setLines((all) => [...all, { ...bubble, from, id: nextId.current++ }]);

  async function send(message: string) {
    const text = message.trim().slice(0, 2000);
    if (!text || busy) return;
    setBusy(true);
    setDraft("");
    add("me", { kind: "text", text });
    setTyping(true);
    let bubbles: Bubble[];
    try {
      const [res] = await Promise.all([
        fetch("/api/brain", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, ...(last ? { last } : {}), country: savedCountry(), hint: localeCountry(navigator.language) }) }),
        wait(calm.current ? 0 : 900), // long enough to see the Elf typing
      ]);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const result = data as CheckResult;
      if (result.command === "COUNTRY" && result.country) saveCountry(result.country); // "US" typed in the chat is remembered
      bubbles = chatBubbles(result);
      setLast((before) => nextLast(result, before));
    } catch (e) {
      bubbles = [{ kind: "text", text: e instanceof Error && e.message ? e.message : FOGGED }];
    }
    // One bubble at a time, with the typing dots between, as in iMessage.
    for (const [i, bubble] of bubbles.entries()) {
      if (i > 0 && !calm.current) {
        setTyping(true);
        await wait(700);
      }
      setTyping(false);
      add("elf", bubble);
    }
    setBusy(false);
  }

  const flagged = last && last.verdict !== "NICE";

  return (
    <div className="phone mx-auto w-full max-w-[23rem]">
      <div className="phone-screen relative flex h-[min(40rem,calc(100dvh-16.75rem))] min-h-[22rem] flex-col text-[#111]">
        <span aria-hidden className="absolute top-2 left-1/2 z-10 h-[1.15rem] w-20 -translate-x-1/2 rounded-full bg-black" />
        <div className="flex flex-col items-center gap-0.5 border-b border-black/10 bg-[#f6f6f6] pt-9 pb-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/web/elf-detective.webp" alt="" width={40} height={40} className="size-10 rounded-full bg-nice-ink object-cover object-top" />
          <span className="text-[11px] font-semibold">Detective Elf</span>
        </div>

        <div role="log" aria-live="polite" aria-label="Chat with the Elf" className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-2.5 py-2 text-[15px] leading-snug">
          <span className="self-center pb-1 text-[11px] font-semibold text-black/45">Today</span>
          {lines.map((line) =>
            line.kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={line.id} src={line.src} alt={line.alt} width={112} height={112} className="animate-pop size-28 self-start" />
            ) : (
              <p key={line.id} className={`${line.from === "me" ? "bubble-me" : "bubble-us"} animate-rise break-words whitespace-pre-wrap`}>
                {line.from === "elf" && <span className="sr-only">Elf: </span>}
                {line.text}
              </p>
            ),
          )}
          {typing && (
            <p aria-label="The Elf is typing" data-typing className="bubble-us animate-pop flex w-14 items-center justify-center gap-1 py-2.5">
              <i className="typing-dot" />
              <i className="typing-dot [animation-delay:0.15s]" />
              <i className="typing-dot [animation-delay:0.3s]" />
            </p>
          )}
          <div ref={end} />
        </div>

        {/* One tap instead of typing: sample scams first, the numbered replies after a warning. */}
        <div role="group" aria-label={flagged ? "Quick replies" : "Sample scams to try"} className="flex gap-1.5 overflow-x-auto border-t border-black/10 px-2.5 pt-2 [scrollbar-width:none]">
          {(flagged ? FOLLOW_UPS.map((f) => ({ label: f.label, send: f.send })) : SAMPLE_SCAMS.map((s) => ({ label: s.label, send: s.text }))).map((chip) => (
            <button key={chip.label} type="button" disabled={busy} onClick={() => send(chip.send)} className="shrink-0 rounded-full border border-[#0a84ff] px-3 py-1.5 text-[13px] font-semibold text-[#0a6fd6] disabled:opacity-50">
              {chip.label}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
          className="flex items-end gap-2 px-2.5 py-2"
        >
          <label htmlFor="chat-msg" className="sr-only">
            Paste a weird message for the Elf
          </label>
          <textarea
            id="chat-msg"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(draft);
              }
            }}
            rows={1}
            maxLength={2000}
            placeholder="Paste a weird message"
            className="max-h-24 min-h-10 flex-1 resize-none rounded-[20px] border border-black/20 bg-white px-3.5 py-2 text-[16px] placeholder:text-black/40"
          />
          <button type="submit" disabled={busy || !draft.trim()} aria-label="Send" className="grid size-10 shrink-0 place-items-center rounded-full bg-[#0a84ff] text-xl font-bold text-white disabled:bg-black/20">
            ↑
          </button>
        </form>
      </div>
    </div>
  );
}
