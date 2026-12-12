"use client";
// iMessage mockup in a phone frame. It plays the real flow on a loop: START,
// a forwarded scam, the Elf typing, then a reply where the NAUGHTY seal stamps
// in before the words appear. Loops every 8 s, pauses off-screen, and stays on
// the finished conversation for people who prefer reduced motion.
import { useEffect, useRef, useState } from "react";
import { SealFace } from "./Seal";

const SCAM = "AusPost: your parcel is on hold. Pay the $1.99 redelivery fee within 24h: auspost-redeliver.help/pay";
const REPLY = "Fake parcel fee. Don't tap the link or pay. Open the AusPost app yourself to check.";

// When each step starts, in ms from the top of the loop.
const STEPS = [0, 700, 1700, 3000] as const; // START, scam, typing, stamped reply
const LOOP_MS = 8000;
const DONE = STEPS.length; // every bubble showing

export function ChatPreview() {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState<number>(DONE);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timers: number[] = [];
    const stop = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
    const play = () => {
      stop();
      setStep(0);
      STEPS.forEach((at, i) => timers.push(window.setTimeout(() => setStep(i + 1), at + 250)));
      timers.push(window.setTimeout(play, LOOP_MS));
    };
    // Only animate while the phone is on screen.
    const io = new IntersectionObserver(
      ([entry]) => {
        stop();
        if (entry.isIntersecting) timers.push(window.setTimeout(play, 2200));
        else setStep(DONE);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      stop();
    };
  }, []);

  return (
    <figure ref={ref} className="phone mx-auto w-full max-w-[19.5rem] text-left sm:max-w-sm">
      <figcaption className="sr-only">
        Example chat. You text START, then forward a parcel fee text. The Elf replies: NAUGHTY. {REPLY}
      </figcaption>
      <div aria-hidden className="phone-screen">
        <div className="flex items-center justify-center gap-2 border-b border-black/10 bg-white/80 py-1.5 text-[11px] font-semibold text-[#111]">
          <span className="grid size-5 place-items-center rounded-full bg-nice-ink text-[10px] text-white">🧝</span>
          Check Twice Elf
        </div>
        <div className="flex h-[11.75rem] flex-col justify-end gap-1.5 px-2.5 py-2 text-[13px] leading-snug sm:h-[13.5rem] sm:text-[14px]">
          {step >= 1 && <p className="bubble-me animate-pop">START</p>}
          {step >= 2 && <p className="bubble-me animate-pop">{SCAM}</p>}
          {step === 3 && (
            <p className="bubble-us animate-pop flex w-14 items-center justify-center gap-1 py-2.5" data-typing>
              <i className="typing-dot" />
              <i className="typing-dot [animation-delay:0.15s]" />
              <i className="typing-dot [animation-delay:0.3s]" />
            </p>
          )}
          {step >= 4 && (
            <div className="bubble-us flex items-center gap-2">
              <span className="relative grid shrink-0 place-items-center">
                <span className="animate-ink-ring absolute inset-0 rounded-full border-[3px] border-naughty [animation-delay:0.25s]" />
                <span className="animate-seal-stamp">
                  <SealFace verdict="NAUGHTY" size={42} />
                </span>
              </span>
              <span className="animate-rise [animation-delay:0.45s]">
                <strong className="text-naughty">NAUGHTY.</strong> {REPLY}
              </span>
            </div>
          )}
        </div>
      </div>
    </figure>
  );
}
