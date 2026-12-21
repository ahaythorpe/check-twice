"use client";
// The Elf, as a chat inside an iPhone, for people without one. It talks to the
// same brain as iMessage (POST /api/brain) and sends the same things in the same
// order: the verdict, the seal, then Santa's pick. The conversation lives in
// this tab only: a refresh keeps it, closing the tab or sending STOP wipes it.
import { MESSAGE_MAX } from "@/lib/limits";
import { shouldAutoCheck } from "@/lib/one-tap";
import Link from "next/link";
import { ChatText } from "./ChatText";
import { useReducedMotion } from "motion/react";
import { characterArt, NERD_ELF_SRC, webGif } from "@/lib/art";
import { castFor } from "@/lib/villains";
import { effectiveCountry, saveCountry, useTheme } from "./CountryPill";
import { browserCountry } from "@/lib/country";
import { useEffect, useRef, useState } from "react";
import { askBrain } from "@/lib/ask-brain";
import type { CheckContext, CheckResult } from "@/lib/brain";
import { samplesFor } from "@/lib/samples";
import { chatBubbles, nextLast, type Bubble } from "@/lib/webchat";
import { noteHurt } from "@/lib/joke-mood";
import { isVerdict, QUICK_REPLIES, readMs } from "@/lib/elf-replies";
import { EXAMPLE_PHOTO } from "@/lib/example-photo";
import { ElfFace, openAgents } from "./ElfAgentsButton";
import { AgentTrace } from "./AgentTrace";
import { ElfScene3D } from "./ElfScene3D";
import { reasoning } from "@/lib/reasoning";
import { CHAT_KEY, packChat, unpackChat } from "@/lib/chat-memory";

type Line = Bubble & { id: number; from: "me" | "elf"; checked?: CheckResult }; // checked: the last bubble of a verdict shows what each Elf agent did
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
const NOT_A_PICTURE = "That file is not a picture so my magnifying glass is no help. Try a screenshot or a photo.";

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

// `home` is the same live chat in the phone on the home page: no back arrow and the home page phone size.
export function ElfChat({ welcome, home = false, sms }: { welcome: string; home?: boolean; sms?: string }) {
  const [lines, setLines] = useState<Line[]>([{ id: 0, from: "elf", kind: "text", text: welcome }]);
  const [typing, setTyping] = useState(false);
  // Santa's Mail Room is the thinking sign inside the phone chat (Bella. 20 Dec). It starts a moment in, so a quick check never loads it.
  const [mailIn, setMailIn] = useState(false);
  useEffect(() => {
    if (!home || !typing) return void queueMicrotask(() => setMailIn(false));
    const t = window.setTimeout(() => setMailIn(true), 500);
    return () => window.clearTimeout(t);
  }, [home, typing]);
  const [thought, setThought] = useState("");
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const country = useTheme(); // the theme picks the Elf and the samples
  const elf = castFor(country ?? "OTHER").elf; // each country has its own Elf
  const face = characterArt(elf.slug) ?? "/art/web/elf-detective.webp"; // shown zoomed in on the Elf's face
  const still = Boolean(useReducedMotion()); // seals show as stills for people who prefer reduced motion
  const [draft, setDraft] = useState("");
  const [panel, setPanel] = useState<"next" | "samples" | undefined>(); // after a warning both lists stay folded so the whole chat shows
  const [more, setMore] = useState(false); // all the example messages, or just the first two
  const [last, setLast] = useState<CheckContext["last"]>();
  const nextId = useRef(1);
  const end = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLInputElement>(null);
  const calm = useRef(false);
  const keep = useRef(false); // false until the saved chat is read back, and for good after STOP

  useEffect(() => {
    calm.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  // A refresh keeps the conversation (a tester, 21 Dec). It lives in this tab's sessionStorage and never leaves the browser.
  useEffect(() => {
    let saved: ReturnType<typeof unpackChat>;
    try {
      saved = unpackChat(sessionStorage.getItem(CHAT_KEY));
    } catch {
      saved = undefined; // storage blocked: the chat just starts fresh
    }
    if (!saved) {
      keep.current = true;
      return;
    }
    const back = saved;
    queueMicrotask(() => {
      nextId.current = Math.max(...back.lines.map((l) => l.id)) + 1;
      setLines(back.lines);
      setLast(back.last);
      keep.current = true;
    });
  }, []);
  useEffect(() => {
    if (!keep.current) return;
    try {
      sessionStorage.setItem(CHAT_KEY, packChat(lines, last));
    } catch {
      // full or blocked: the chat still works, it just will not survive a refresh
    }
  }, [lines, last]);

  // Keep the newest bubble in view, inside the phone only (the page never jumps).
  useEffect(() => {
    const box = end.current?.parentElement;
    box?.scrollTo({ top: box.scrollHeight, behavior: calm.current ? "auto" : "smooth" });
  }, [lines, typing, thought]);

  const add = (from: Line["from"], bubble: Bubble, checked?: CheckResult) => setLines((all) => [...all, { ...bubble, from, id: nextId.current++, ...(checked ? { checked } : {}) }]);

  function send(message: string) {
    const text = message.trim().slice(0, MESSAGE_MAX);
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

  // A made up photo of a fake myGov email, sent down the same path as a real photo so people can see how it works.
  async function sendExample() {
    if (busy) return;
    const mine: Bubble = { kind: "image", src: EXAMPLE_PHOTO.src, alt: "Example photo of a fake myGov email" };
    try {
      const file = await (await fetch(EXAMPLE_PHOTO.src)).blob();
      return ask({ image: await shrink(new File([file], "example.jpg", { type: "image/jpeg" })) }, mine, EXAMPLE_PHOTO.words);
    } catch {
      return ask({ text: EXAMPLE_PHOTO.words }, mine);
    }
  }

  // `words`: what a known example photo says, used only if the photo reader is slow or down.
  async function ask(body: { text: string } | { image: string }, mine: Bubble, words?: string) {
    setBusy(true);
    setReading("image" in body);
    // On Home the answer's place shows a first look at once, so nobody waits at a blank spot (a tester. 20 Dec).
    // (Not for a one word reply like BLOCK or 1: the card from before stays.)
    if (home && ("image" in body || (body.text.length >= 20 && /\s/.test(body.text)))) window.dispatchEvent(new CustomEvent("elf:checking", { detail: "text" in body ? body.text : "" }));
    add("me", mine);
    setTyping(true);
    let bubbles: Bubble[];
    let checked: CheckResult | undefined;
    try {
      const [result] = await Promise.all([
        askBrain({ ...body, ...(last ? { last } : {}), country: effectiveCountry(), hint: browserCountry() }).catch((e) => {
          if (!words) throw e;
          return askBrain({ text: words, country: effectiveCountry(), hint: browserCountry() });
        }),
        wait(calm.current ? 0 : 900), // long enough to see the Elf typing
      ]);
      if (result.command === "COUNTRY" && result.country) saveCountry(result.country); // "US" typed in the chat is remembered
      if (result.command === "OPTOUT") {
        // STOP: nothing from this chat is kept for a refresh
        keep.current = false;
        try {
          sessionStorage.removeItem(CHAT_KEY);
        } catch {}
      }
      bubbles = chatBubbles(result);
      // On Home the card under the phone carries the rest, so the phone says it once (a tester: the card repeats the bubble).
      if (home && isVerdict(result) && !result.command) bubbles = [...bubbles.slice(0, 2), { kind: "text", text: "The full answer is on the card" }];
      if (isVerdict(result) && !result.command) checked = result;
      // The card lands now. The phone goes on telling the story while it is read (a tester. 20 Dec: the wait was long).
      if (home && checked) window.dispatchEvent(new CustomEvent("elf:card", { detail: { result: checked, message: result.scanned_text ?? ("text" in body ? body.text : "") } }));
      if (!checked && home) window.dispatchEvent(new CustomEvent("elf:checking-end"));
      if (checked && !calm.current) {
        for (const t of reasoning(checked)) {
          setThought(`${t.who}: ${t.line}`);
          await wait(450);
        }
        setThought("");
      }
      if (result.command === "PAID" || result.command === "BANK") noteHurt();
      setLast((before) => nextLast(result, before));
    } catch (e) {
      if (home) window.dispatchEvent(new CustomEvent("elf:checking-end"));
      bubbles = [{ kind: "text", text: e instanceof Error && e.message ? e.message : FOGGED }];
    }
    setReading(false);
    // One bubble at a time, with the typing dots between, as in iMessage.
    for (const [i, bubble] of bubbles.entries()) {
      if (i > 0 && !calm.current) {
        setTyping(true);
        const before = bubbles.slice(0, i).findLast((b) => b.kind === "text");
        await wait(bubble.kind === "image" ? 700 : before?.kind === "text" ? readMs(before.text) : 2500); // time to read one before the next (Bella. 21 Dec)
      }
      setTyping(false);
      add("elf", bubble, i === bubbles.length - 1 ? checked : undefined);
    }
    setBusy(false);
  }

  // On Home the sample buttons under the phone talk to it.
  const speak = useRef(send);
  useEffect(() => {
    speak.current = send;
  });
  useEffect(() => {
    if (!home) return;
    const on = (e: Event) => void speak.current(String((e as CustomEvent<string>).detail ?? ""));
    window.addEventListener("elf:say", on);
    return () => window.removeEventListener("elf:say", on);
  }, [home]);

  const flagged = last && last.verdict !== "NICE";
  const all = samplesFor(country);
  const examples = [...all.filter((x) => /mum|mom/i.test(x.label)), ...all.filter((x) => !/mum|mom/i.test(x.label))]; // Hi Mum leads
  const chip = (x: { label: string; text: string }) => (
    <button key={x.label} type="button" disabled={busy} onClick={() => (setMore(false), setPanel(undefined), void send(x.text))} className="phone-chip">
      {x.label}
    </button>
  );

  return (
    <div data-elf-phone className={`phone-silver text-left ${home ? "" : "phone-silver-chat"}`}>
      <div className="phone-silver-screen relative flex h-[min(42rem,calc(100dvh-15rem))] min-h-[24rem] flex-col text-[#1b1b1b]">
        {/* Glass: one soft sweep of light when the chat opens. then a faint still highlight. It never covers taps. */}
        <span aria-hidden className="phone-shimmer" />
        {/* Status bar and Dynamic Island. like a real phone. Decoration only. */}
        <div aria-hidden className="relative flex h-10 shrink-0 items-end justify-between bg-[#236b50] px-8 pb-1 text-[13px] font-semibold text-white">
          <span>9:41</span>
          <span className="absolute top-2.5 left-1/2 h-[1.35rem] w-[5.5rem] -translate-x-1/2 rounded-full bg-black" />
          <svg viewBox="0 0 60 14" className="h-3.5 w-[3.75rem]" fill="currentColor">
            <rect x="0" y="9" width="3" height="5" rx="1" />
            <rect x="5" y="6" width="3" height="8" rx="1" />
            <rect x="10" y="3" width="3" height="11" rx="1" />
            <rect x="15" y="0" width="3" height="14" rx="1" />
            <path d="M24 5.2a9 9 0 0 1 12 0l-1.6 1.7a6.6 6.6 0 0 0-8.8 0zM27 8.4a4.6 4.6 0 0 1 6 0L30 11.6z" />
            <rect x="41" y="1.5" width="16" height="11" rx="3" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <rect x="43" y="3.5" width="12" height="7" rx="1.5" />
            <rect x="58" y="5" width="1.6" height="4" rx="0.8" />
          </svg>
        </div>
        <div className="elf-banner flex shrink-0 items-center gap-2.5 px-3 py-2">
          {!home && (
            <Link href="/" aria-label="Back to the home page" className="grid size-8 shrink-0 place-items-center rounded-full text-2xl leading-none font-bold text-white/90 no-underline">
              ‹
            </Link>
          )}
          <span role="img" aria-label={`The ${elf.name}`} className="elf-face size-12 shrink-0 ring-2 ring-[#f2c14e]" style={{ backgroundImage: `url(${face})` }} />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="display truncate text-[19px] font-bold text-white">The {elf.name}</span>
            <span className="flex items-center gap-1 text-[12px] font-semibold text-white/85">
              <i aria-hidden className="size-2 rounded-full bg-[#4ade80]" /> Online
            </span>
          </span>
        </div>

        <div role="log" aria-live="polite" aria-label="Chat with the Elf" className="no-bar flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto bg-[#fbf3e1] px-3 py-2.5 text-[15px] leading-snug">
          <span className="self-center pb-0.5 text-[11px] font-semibold text-black/45">Today</span>
          {lines.map((line) =>
            line.kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={line.id} src={line.from === "me" ? line.src : `${webGif(line.src, still)}${still ? "" : `?m=${line.id}`}`} alt={line.alt} width={112} height={112} className={line.from === "me" ? "animate-pop max-h-40 w-auto max-w-[60%] self-end rounded-2xl" : "animate-pop size-28 self-start"} />
            ) : (
              <div key={line.id} className={`animate-rise flex max-w-[92%] items-end gap-1.5 ${line.from === "me" ? "self-end" : "self-start"} ${line.checked ? "flex-wrap" : ""}`}>
                {line.from === "elf" && (
                  <span aria-hidden className="elf-face size-7 shrink-0 ring-1 ring-[#e6d3a8]" style={{ backgroundImage: `url(${face})` }} />
                )}
                <p className={`${line.from === "me" ? "elf-bubble-me" : "elf-bubble-us"} min-w-0 break-words whitespace-pre-wrap`}>
                  {line.from === "elf" && <span className="sr-only">Elf: </span>}
                  {line.from === "elf" ? <ChatText text={line.id === 0 ? line.text.replace(/^[A-Z][\w ]* Elf(?= on duty)/, elf.name) : line.text} /> : line.text}
                </p>
                {line.checked && <AgentTrace result={line.checked} />}
              </div>
            ),
          )}
          {reading && (
            // Reading a photo takes a few seconds: the Nerd Elf bobs while it reads. Still for reduced motion.
            <div role="status" data-reading className="flex flex-col items-center gap-1 self-center py-1 text-[12px] font-semibold text-black/55">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={NERD_ELF_SRC} alt="" width={96} height={96} className="nerd-bob size-24 object-contain" />
              The Elf is reading your photo by candlelight.
            </div>
          )}
          {typing && (
            <p aria-label="The Elf is typing" data-typing className="elf-bubble-us animate-pop ml-[2.15rem] flex w-14 items-center justify-center gap-1 self-start py-2.5">
              <i className="typing-dot" />
              <i className="typing-dot [animation-delay:0.15s]" />
              <i className="typing-dot [animation-delay:0.3s]" />
            </p>
          )}
          {home && typing && mailIn && (
            <div data-mail-phone className="ml-[2.15rem] w-[11rem] self-start">
              <ElfScene3D scene="mail" caption="Your message is in the post." />
            </div>
          )}
          {thought && (
            <p data-thought role="status" className="ml-[2.15rem] self-start text-[12px] font-semibold text-black/60">
              {thought}
            </p>
          )}
          <div ref={end} />
        </div>

        {/* After a warning: what to do next, and the Elf agent to walk through it. Always: example messages to send (Bella. 21 Dec). */}
        <div className="border-t border-[#e6d3a8] bg-[#fbf3e1] pt-1.5">
          {flagged && (
            <div className="phone-next">
              <button type="button" data-next aria-expanded={panel === "next"} aria-controls="phone-next-list" onClick={() => setPanel(panel === "next" ? undefined : "next")} className="phone-step">
                <ElfFace />
                <span className="min-w-0 flex-1 text-left">
                  <b className="block text-[18px] leading-tight">Next: what to do</b>
                  <span className="block text-[14px] leading-tight font-semibold">{panel === "next" ? "Tap to fold away" : `Tap to see ${sms ? 6 : 5} choices`}</span>
                </span>
                <span aria-hidden className={`text-[18px] leading-none font-black ${panel === "next" ? "rotate-180" : ""}`}>▼</span>
              </button>
              {panel === "next" && (
                <div id="phone-next-list" role="group" aria-label="What next">
                  {/* iMessage first: that is where the Elf lives, with nothing to open or paste (Bella. 21 Dec: highlight Linq). */}
                  {sms && (
                    <a href={sms} data-next-imessage className="phone-imessage">
                      <span aria-hidden className="text-[22px]">💬</span>
                      <span className="min-w-0 flex-1">
                        <b className="block text-[17px] leading-tight">Do this in iMessage</b>
                        <span className="block text-[14px] leading-tight font-semibold">Real texts. Powered by Linq</span>
                      </span>
                    </a>
                  )}
                  <button type="button" data-step-through onClick={() => (setPanel(undefined), openAgents())} className="phone-chip mt-1.5 w-full justify-center">
                    Step me through it
                  </button>
                  <div className="phone-grid">
                    {QUICK_REPLIES.filter((f) => f.send !== "DEMO").map((f) => (
                      <button key={f.send} type="button" disabled={busy} onClick={() => (setPanel(undefined), void send(f.send))} className="phone-chip justify-center">
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          {/* Sample texts to send, always at the foot of the phone (Bella. 21 Dec). They wrap and never run off the edge (a tester. 16 Dec). */}
          <div role="group" aria-label="Sample texts to send" className="phone-samples">
            {flagged ? (
              <button type="button" data-samples-toggle aria-expanded={panel === "samples"} onClick={() => setPanel(panel === "samples" ? undefined : "samples")} className="phone-fold">
                Try another fake scam text <span aria-hidden className={`inline-block ${panel === "samples" ? "rotate-180" : ""}`}>▼</span>
              </button>
            ) : (
              <p className="phone-row-name">Tap a fake scam text to send it</p>
            )}
            {(!flagged || panel === "samples") && (
              <div className="phone-row">
                {examples.slice(0, 3).map(chip)}
                <button type="button" data-example-photo disabled={busy} onClick={() => (setPanel(undefined), void sendExample())} className="phone-chip" aria-label="Send a photo of a fake myGov email">
                  📷 myGov email
                </button>
                {more && examples.slice(3).map(chip)}
                {more && chip({ label: "DEMO", text: "DEMO" })}
                <button type="button" data-more-examples aria-expanded={more} onClick={() => setMore(!more)} className="phone-chip">
                  {more ? "Less" : "More"}
                </button>
              </div>
            )}
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
          className="flex items-end gap-2 bg-[#fbf3e1] px-4 pt-2 pb-6"
        >
          {/* File and camera in one: a phone offers "Take Photo" and "Photo Library". */}
          <input ref={photo} id="chat-photo" type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => { void sendPhoto(e.target.files?.[0]); e.target.value = ""; }} />
          <button type="button" data-upload disabled={busy} onClick={() => photo.current?.click()} aria-label="Upload a photo" title="Upload a photo" className="grid size-11 shrink-0 place-items-center rounded-full border-[1.5px] border-[#1c5a43] bg-[#fffaf0] text-[#1c5a43] disabled:opacity-50">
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
            onPaste={(e) => {
              // One paste. one verdict (a builder. 18 Dec): a whole message pasted into an empty box is checked at once.
              const pasted = e.clipboardData.getData("text");
              if (shouldAutoCheck(pasted, draft)) {
                e.preventDefault();
                send(pasted);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(draft);
              }
            }}
            rows={1}
            maxLength={MESSAGE_MAX}
            placeholder={"Paste a message"}
            className="no-bar max-h-24 min-h-11 min-w-0 flex-1 resize-none rounded-[20px] border border-[#d8c9a6] bg-white px-3.5 py-2 text-[16px] placeholder:text-black/40"
          />
          <button type="submit" data-keep-clear disabled={busy || !draft.trim()} aria-label="Send" className="grid size-11 shrink-0 place-items-center rounded-full bg-[#1c5a43] text-white disabled:bg-black/20">
            <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
              <path d="M3.4 20.4 21 12 3.4 3.6l1.9 6.9L14 12l-8.7 1.5z" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
