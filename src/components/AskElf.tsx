"use client";
// The round "Ask the Elf agent" button on every page (v3.16.3). Tap it and a
// panel shows the five Elf agents and a box to paste a message into. The button
// steps aside when it would cover something that matters and while you type.
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const AskElfPanel = dynamic(() => import("./AskElfPanel").then((m) => m.AskElfPanel), { ssr: false });
// Never on top of these: START. the action under a verdict. a send button. the follow along shortcut.
const KEEP_CLEAR = "[data-start],[data-start-number],[data-try-link],[data-do-now],[data-keep-clear],.btn-check,[data-elf-plan] button,[data-stop-actions] button";

export function AskElf({ sms }: { sms?: string }) {
  const [open, setOpen] = useState(false);
  const [aside, setAside] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const me = button.current?.getBoundingClientRect();
      if (!me) return;
      const typing = document.activeElement?.matches("textarea,input:not([type=checkbox])") ?? false;
      const covers = [...document.querySelectorAll(KEEP_CLEAR)].some((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.left < me.right && r.right > me.left && r.top < me.bottom && r.bottom > me.top;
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
      <button ref={button} type="button" data-ask-elf aria-label="Ask the Elf agent" aria-haspopup="dialog" aria-hidden={aside || undefined} tabIndex={aside ? -1 : undefined} className={`ask-elf ${aside ? "ask-elf-aside" : ""}`} onClick={() => setOpen(true)}>
        <span aria-hidden className="ask-elf-face" />
        <span aria-hidden className="ask-elf-label">
          Ask the Elf agent
        </span>
      </button>
      {open && <AskElfPanel sms={sms} onClose={() => setOpen(false)} />}
    </>
  );
}
