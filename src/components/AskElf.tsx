"use client";
// The round "Ask the Elf agent" button on every page (v3.16.3). Tap it and a
// panel shows the five Elf agents and a box to paste a message into. The button
// steps aside when it would cover something that matters and while you type.
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { HELLO, HELLO_SHORT, MET_KEY } from "@/lib/elf-hello";

const AskElfPanel = dynamic(() => import("./AskElfPanel").then((m) => m.AskElfPanel), { ssr: false });
// Never on top of these: START. the action under a verdict. a send button. the follow along shortcut.
const KEEP_CLEAR = "[data-start],[data-start-number],[data-try-link],[data-do-now],[data-keep-clear],.btn-check,[data-elf-plan] button,[data-stop-actions] button";

export function AskElf({ sms }: { sms?: string }) {
  const [open, setOpen] = useState(false);
  const [aside, setAside] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const hello = useRef<HTMLDivElement>(null);
  const [greet, setGreet] = useState(false); // the hello bubble. once per browser

  const meet = () => {
    setGreet(false);
    try {
      localStorage.setItem(MET_KEY, "1");
    } catch {
      // private mode: it may say hello again next time
    }
  };
  useEffect(() => {
    let met = false;
    try {
      met = localStorage.getItem(MET_KEY) === "1";
    } catch {}
    if (met) return;
    const show = window.setTimeout(() => setGreet(true), 2200);
    const hide = window.setTimeout(() => setGreet(false), 14000); // it never hangs around
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const me = button.current?.getBoundingClientRect();
      if (!me) return;
      const say = hello.current?.getBoundingClientRect();
      const typing = document.activeElement?.matches("textarea,input:not([type=checkbox])") ?? false;
      const covers = [...document.querySelectorAll(KEEP_CLEAR)].some((el) => {
        const r = el.getBoundingClientRect();
        return [me, say].some((m) => m && r.width > 0 && r.left < m.right && r.right > m.left && r.top < m.bottom && r.bottom > m.top);
      });
      setAside(typing || covers);
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(look);
    };
    soon();
    const events = ["scroll", "resize", "focusin", "focusout", "elf:result"] as const;
    for (const e of events) window.addEventListener(e, soon, { passive: true });
    const tick = window.setInterval(soon, 1500); // a page that grows by itself
    return () => {
      for (const e of events) window.removeEventListener(e, soon);
      window.clearInterval(tick);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      {greet && !open && (
        <div ref={hello} data-elf-hello role="status" className={`elf-hello ${aside ? "ask-elf-aside" : ""}`}>
          <button type="button" className="elf-hello-words" tabIndex={aside ? -1 : undefined} onClick={() => (meet(), setOpen(true))}>
            <strong>{HELLO}</strong> {HELLO_SHORT} <span className="underline underline-offset-2">Meet me</span>
          </button>
          <button type="button" aria-label="Close hello" className="elf-hello-x" tabIndex={aside ? -1 : undefined} onClick={meet}>
            ×
          </button>
        </div>
      )}
      <button ref={button} type="button" data-ask-elf aria-label="Step by step help from the Elf" aria-haspopup="dialog" aria-hidden={aside || undefined} tabIndex={aside ? -1 : undefined} className={`ask-elf ${aside ? "ask-elf-aside" : ""}`} onClick={() => (meet(), setOpen(true))}>
        <span aria-hidden className={`ask-elf-face ${greet ? "ask-elf-wave" : ""}`} />
        <span aria-hidden className="ask-elf-label">
          Step by step help
        </span>
      </button>
      {open && <AskElfPanel sms={sms} onClose={() => setOpen(false)} />}
    </>
  );
}
