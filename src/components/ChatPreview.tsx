"use client";
// iMessage preview in a phone frame. It plays the real conversation on a loop:
// START, the Elf's welcome, a forwarded scam, then the verdict, the seal and
// Santa's pick, one bubble at a time with the typing dots between, exactly as
// in the chat. The lines come from the brain (previewScript), so the words and
// line breaks are the ones people really get. Older bubbles scroll up out of
// view as in Messages. Pauses off-screen; people who prefer reduced motion see
// the finished conversation.
import { useEffect, useRef, useState } from "react";
import type { PreviewLine } from "@/lib/webchat";
import { useReducedMotion } from "motion/react";
import { characterArt, webGif } from "@/lib/art";
import { ChatText, plainChat } from "./ChatText";

const ME_MS = 900; // a bubble you send
const TYPING_MS = 800; // the Elf typing before each of its bubbles
const READ_MS = 1500; // time to read an Elf bubble
const HOLD_MS = 6000; // rest on the finished chat before it starts again

const FACE = characterArt("detective-elf-au") ?? "/art/web/elf-detective.webp";

export function ChatPreview({ lines }: { lines: PreviewLine[] }) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(lines.length);
  const [typing, setTyping] = useState(false);
  const [round, setRound] = useState(0); // each loop of the chat plays the seal GIF from its first frame
  const calm = Boolean(useReducedMotion());

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timers: number[] = [];
    const stop = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
    const at = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));
    const play = () => {
      stop();
      setRound((n) => n + 1);
      setShown(0);
      setTyping(false);
      let t = 300;
      lines.forEach((line, i) => {
        if (line.from === "elf") {
          at(t, () => setTyping(true));
          t += TYPING_MS;
        }
        at(t, () => {
          setTyping(false);
          setShown(i + 1);
        });
        t += line.from === "me" ? ME_MS : line.kind === "image" ? ME_MS : READ_MS;
      });
      at(t + HOLD_MS, play);
    };
    // Only animate while the phone is on screen.
    const io = new IntersectionObserver(
      ([entry]) => {
        stop();
        setTyping(false);
        if (entry.isIntersecting) at(2200, play);
        else setShown(lines.length);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      stop();
    };
  }, [lines]);

  return (
    <figure ref={ref} data-preview-phone className="phone-silver w-full text-left">
      <figcaption className="sr-only">
        A real chat with the Elf.{" "}
        {lines.map((l) => `${l.from === "me" ? "You" : "Elf"}: ${(l.kind === "text" ? plainChat(l.text) : l.alt).replace(/[.!?]+$/, "")}.`).join(" ")}
      </figcaption>
      {/* The same silver phone as the web chat: status bar. green and gold banner. parchment bubbles and one sweep of light. */}
      <div aria-hidden className="phone-silver-screen relative text-[#1b1b1b]">
        <span className="phone-shimmer" />
        <div className="relative flex h-7 items-center justify-between bg-white px-5 text-[11px] font-semibold text-black">
          <span>9:41</span>
          <span className="absolute top-1 left-1/2 h-[1.1rem] w-[4.5rem] -translate-x-1/2 rounded-full bg-black" />
          <svg viewBox="0 0 60 14" className="h-3 w-[3.2rem]" fill="currentColor">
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
        <div className="elf-banner flex items-center gap-2 px-3 py-1.5">
          <span role="img" aria-label="The Detective Elf" className="elf-face size-9 shrink-0 ring-2 ring-[#f2c14e]" style={{ backgroundImage: `url(${FACE})` }} />
          <span className="flex flex-col leading-tight">
            <span className="display text-[15px] font-bold text-white">The Detective Elf</span>
            <span className="flex items-center gap-1 text-[10px] font-semibold text-white/85">
              <i className="size-1.5 rounded-full bg-[#4ade80]" /> Online
            </span>
          </span>
        </div>
        <div data-preview-chat className="flex h-[21rem] flex-col justify-end gap-1.5 overflow-hidden bg-[#fbf3e1] px-2.5 py-2 text-[13px] max-sm:pb-14 leading-snug sm:h-[23rem] sm:text-[14px]">
          {lines.slice(0, shown).map((line, i) =>
            line.kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={`${i}-${round}`} src={`${webGif(line.src, calm)}${calm ? "" : `?round=${round}`}`} alt={line.alt} width={96} height={96} className="animate-pop size-24 shrink-0 self-start" />
            ) : (
              <p key={i} className={`${line.from === "me" ? "elf-bubble-me self-end" : "elf-bubble-us self-start"} animate-rise max-w-[86%] shrink-0 break-words whitespace-pre-wrap`}>
                <ChatText text={line.text} />
              </p>
            ),
          )}
          {typing && (
            <p className="elf-bubble-us animate-pop flex w-14 shrink-0 items-center justify-center gap-1 self-start py-2.5" data-typing>
              <i className="typing-dot" />
              <i className="typing-dot [animation-delay:0.15s]" />
              <i className="typing-dot [animation-delay:0.3s]" />
            </p>
          )}
        </div>
      </div>
    </figure>
  );
}
