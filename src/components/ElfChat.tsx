"use client";
// The Elf, as a chat inside an iPhone, for people without one. It talks to the
// same brain as iMessage (POST /api/brain) and sends the same things in the same
// order: the verdict, the seal, then Santa's pick. The conversation lives in
// this tab only and is gone when it closes.
import { ChatText } from "./ChatText";
import { useReducedMotion } from "motion/react";
import { characterArt, NERD_ELF_SRC, webGif } from "@/lib/art";
import { castFor } from "@/lib/villains";
import { saveCountry, savedCountry, useCountry } from "./CountryPill";
import { localeCountry } from "@/lib/country";
import { useEffect, useRef, useState } from "react";
import type { CheckContext, CheckResult } from "@/lib/brain";
import { samplesFor } from "@/lib/samples";
import { chatBubbles, nextLast, type Bubble } from "@/lib/webchat";
import { QUICK_REPLIES } from "@/lib/elf-replies";

type Line = Bubble & { id: number; from: "me" | "elf" };
const FOGGED = "My magnifying glass fogged up. Send it again?";
// A phone photo can be many megabytes. Shrink it in the browser before it is
// sent so it uploads fast and fits the size limit. Text stays easy to read at 1600 px.
async function shrink(file: File): Promise<string> {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}
const NOT_A_PICTURE = "That file is not a picture I can open. Try a screenshot or a photo.";

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export function ElfChat({ welcome }: { welcome: string }) {
  const [lines, setLines] = useState<Line[]>([{ id: 0, from: "elf", kind: "text", text: welcome }]);
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const country = useCountry();
  const elf = castFor(country ?? "AU").elf; // each country has its own Elf
  const still = Boolean(useReducedMotion()); // seals show as stills for people who prefer reduced motion
  const [draft, setDraft] = useState("");
  const [last, setLast] = useState<CheckContext["last"]>();
  const nextId = useRef(1);
  const end = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLInputElement>(null);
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

  function send(message: string) {
    const text = message.trim().slice(0, 2000);
    if (!text || busy) return;
    setDraft("");
    return ask({ text }, { kind: "text", text });
  }

  // A photo of a message. It is read on the same path as a photo sent in iMessage.
  async function sendPhoto(file: File | undefined) {
    if (!file || busy) return;
    let image: string;
    try {
      image = await shrink(file);
    } catch {
      add("elf", { kind: "text", text: NOT_A_PICTURE });
      return;
    }
    return ask({ image }, { kind: "image", src: image, alt: "The photo you sent" });
  }

  async function ask(body: { text: string } | { image: string }, mine: Bubble) {
    setBusy(true);
    setReading("image" in body);
    add("me", mine);
    setTyping(true);
    let bubbles: Bubble[];
    try {
      const [res] = await Promise.all([
        fetch("/api/brain", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, ...(last ? { last } : {}), country: savedCountry(), hint: localeCountry(navigator.language) }) }),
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
    setReading(false);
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
          <img src={characterArt(elf.slug) ?? "/art/web/elf-detective.webp"} alt={`The ${elf.name}`} width={40} height={40} className="size-10 rounded-full bg-nice-ink/15 object-cover object-top" />
          <span className="text-[11px] font-semibold">{elf.name}</span>
        </div>

        <div role="log" aria-live="polite" aria-label="Chat with the Elf" className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-2.5 py-2 text-[15px] leading-snug">
          <span className="self-center pb-1 text-[11px] font-semibold text-black/45">Today</span>
          {lines.map((line) =>
            line.kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={line.id} src={line.from === "me" ? line.src : `${webGif(line.src, still)}${still ? "" : `?m=${line.id}`}`} alt={line.alt} width={112} height={112} className={line.from === "me" ? "animate-pop max-h-40 w-auto max-w-[60%] self-end rounded-2xl" : "animate-pop size-28 self-start"} />
            ) : (
              <p key={line.id} className={`${line.from === "me" ? "bubble-me" : "bubble-us"} animate-rise break-words whitespace-pre-wrap`}>
                {line.from === "elf" && <span className="sr-only">Elf: </span>}
                {line.from === "elf" ? <ChatText text={line.text} /> : line.text}
              </p>
            ),
          )}
          {reading && (
            // Reading a photo takes a few seconds: the Nerd Elf bobs while it reads. Still for reduced motion.
            <div role="status" data-reading className="flex flex-col items-center gap-1 self-center py-1 text-[12px] font-semibold text-black/55">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={NERD_ELF_SRC} alt="" width={96} height={96} className="nerd-bob size-24 object-contain" />
              The Elf is reading your photo.
            </div>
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

        {/* One tap instead of typing. The same options as iMessage: 1 2 3 BLOCK DEMO after a warning. Sample scams and DEMO before one. */}
        <p className="border-t border-black/10 px-2.5 pt-1.5 text-[11px] font-semibold text-black/50">{flagged ? "Quick replies" : "Try a real scam"}</p>
        <div role="group" aria-label={flagged ? "Quick replies" : "Try a real scam"} className="flex gap-1.5 overflow-x-auto px-2.5 pt-1 [scrollbar-width:none]">
          {(flagged ? QUICK_REPLIES.map((f) => ({ label: f.label, send: f.send })) : [...samplesFor(country).map((s) => ({ label: s.label, send: s.text })), { label: "DEMO", send: "DEMO" }]).map((chip) => (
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
          {/* File and camera in one: a phone offers "Take Photo" and "Photo Library". */}
          <input ref={photo} id="chat-photo" type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => { void sendPhoto(e.target.files?.[0]); e.target.value = ""; }} />
          <button type="button" data-upload disabled={busy} onClick={() => photo.current?.click()} aria-label="Upload a photo" title="Upload a photo" className="grid size-9 shrink-0 place-items-center rounded-full border border-black/20 text-[#0a6fd6] disabled:opacity-50">
            <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
          </button>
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
