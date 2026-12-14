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
import { webGif } from "@/lib/art";
import { ChatText, plainChat } from "./ChatText";

const ME_MS = 900; // a bubble you send
const TYPING_MS = 800; // the Elf typing before each of its bubbles
const READ_MS = 1500; // time to read an Elf bubble
const HOLD_MS = 6000; // rest on the finished chat before it starts again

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
    <figure ref={ref} className="phone w-full text-left">
      <figcaption className="sr-only">
        A real chat with the Elf.{" "}
        {lines.map((l) => `${l.from === "me" ? "You" : "Elf"}: ${(l.kind === "text" ? plainChat(l.text) : l.alt).replace(/[.!?]+$/, "")}.`).join(" ")}
      </figcaption>
      <div aria-hidden className="phone-screen">
        <div className="flex items-center justify-center gap-2 border-b border-black/10 bg-white/80 py-1.5 text-[11px] font-semibold text-[#111]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/web/elf-detective.webp" alt="The Detective Elf" width={20} height={20} className="size-5 rounded-full bg-nice-ink object-cover object-top" />
          Detective Elf
        </div>
        <div data-preview-chat className="flex h-[21rem] flex-col justify-end gap-1.5 overflow-hidden px-2.5 py-2 text-[13px] max-sm:pb-14 leading-snug sm:h-[23rem] sm:text-[14px]">
          {lines.slice(0, shown).map((line, i) =>
            line.kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={`${i}-${round}`} src={`${webGif(line.src, calm)}${calm ? "" : `?round=${round}`}`} alt={line.alt} width={96} height={96} className="animate-pop size-24 shrink-0 self-start" />
            ) : (
              <p key={i} className={`${line.from === "me" ? "bubble-me" : "bubble-us"} animate-rise shrink-0 break-words whitespace-pre-wrap`}>
                <ChatText text={line.text} />
              </p>
            ),
          )}
          {typing && (
            <p className="bubble-us animate-pop flex w-14 shrink-0 items-center justify-center gap-1 py-2.5" data-typing>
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
