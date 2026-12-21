"use client";
// The round "Ask the Elf agent" button on every page (v3.16.3). Tap it and a
// panel shows the five Elf agents and a box to paste a message into. The button
// steps aside when it would cover something that matters and while you type.
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ELF_TIP, HELLO, HELLO_PURPOSE, HELLO_SHORT, MET_KEY, TIP_KEY } from "@/lib/elf-hello";
import { Elf3D } from "./Elf3D";

const AskElfPanel = dynamic(() => import("./AskElfPanel").then((m) => m.AskElfPanel), { ssr: false });
// Never on top of these: START. the action under a verdict. a send button. the follow along shortcut.
const KEEP_CLEAR = ".phone-chip,[data-start],[data-start-number],[data-try-link],[data-do-now],[data-keep-clear],.btn-check,[data-elf-plan] button,[data-stop-actions] button,main summary,.gift-tag,.chip,.green-btn,.tour-way";
const TAPPABLE = "a[href],button,summary,input,textarea,select";

export function AskElf({ sms }: { sms?: string }) {
  const [open, setOpen] = useState(false);
  const [aside, setAside] = useState(false);
  const [room, setRoom] = useState({ tip: false, hello: false }); // is there an empty spot for each bubble right now
  const button = useRef<HTMLButtonElement>(null);
  const [greet, setGreet] = useState(false); // the hello bubble. once per browser
  const [tip, setTip] = useState(false); // the short offer of help. once per visit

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
    // Not inside another page (the Merry Shipmas preview). A tester said it covered the desk (18 Dec).
    if (window.self !== window.top) return;
    const show = window.setTimeout(() => setGreet(true), 7000) // not on the first screen: START stays clear (a builder. 19 Dec);
    // Any use of the page puts it away. It covers the desk until you do something.
    const away = (e: Event) => {
      if (e.type === "pointerdown" && ((e.target as Element | null)?.closest?.(".elf-popout") || !document.querySelector("[data-elf-hello]"))) return; // not seen yet: a scroll does not use it up
      window.clearTimeout(show); // someone who has started a check is not interrupted with a hello over their answer
      setGreet(false);
      try {
        localStorage.setItem(MET_KEY, "1");
      } catch {}
    };
    const events = ["elf:say", "elf:card", "elf:scan", "pointerdown", "keydown"];
    for (const e of events) window.addEventListener(e, away, { passive: true });
    return () => {
      window.clearTimeout(show);
      for (const e of events) window.removeEventListener(e, away);
    };
  }, []);

  // "Want some help?" Once a visit. A few seconds after the page loads. Any use of the page puts it away.
  useEffect(() => {
    if (window.self !== window.top) return; // not inside another page
    try {
      if (sessionStorage.getItem(TIP_KEY) === "1") return;
    } catch {}
    const show = window.setTimeout(() => {
      setTip(true);
      try {
        sessionStorage.setItem(TIP_KEY, "1");
      } catch {}
    }, 4000);
    const away = (e: Event) => {
      if (e.type === "pointerdown" && ((e.target as Element | null)?.closest?.("[data-elf-tip]") || !document.querySelector("[data-elf-tip]"))) return;
      window.clearTimeout(show);
      setTip(false);
    };
    const events = ["elf:say", "elf:card", "elf:scan", "pointerdown", "keydown"];
    for (const e of events) window.addEventListener(e, away, { passive: true });
    return () => {
      window.clearTimeout(show);
      for (const e of events) window.removeEventListener(e, away);
    };
  }, []);

  // Neither hangs around. The clock runs only while it can be seen.
  const greetSeen = greet && !open && room.hello;
  const tipSeen = tip && !greet && !open && !aside && room.tip;
  useEffect(() => {
    if (!greetSeen) return;
    const hide = window.setTimeout(() => setGreet(false), 6000);
    return () => window.clearTimeout(hide);
  }, [greetSeen]);
  useEffect(() => {
    if (!tipSeen) return;
    const hide = window.setTimeout(() => setTip(false), 10000);
    return () => window.clearTimeout(hide);
  }, [tipSeen]);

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
      // The two bubbles only show where they cover no button, link or box at all (Bella. 21 Dec: make sure nothing overlaps).
      const taps = [...document.querySelectorAll<HTMLElement>(TAPPABLE)].filter((el) => !el.closest(".elf-popout,[data-elf-tip],[data-ask-elf],dialog")).map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0 && r.bottom > 0 && r.top < window.innerHeight);
      const free = (w: number, h: number, up: number) => {
        const right = document.documentElement.clientWidth - 8;
        const bottom = window.innerHeight - up;
        return !taps.some((r) => r.right > right - w && r.left < right && r.bottom > bottom - h && r.top < bottom);
      };
      const next = { tip: free(Math.min(270, window.innerWidth - 16), 250, 96), hello: free(Math.min(330, window.innerWidth - 16), 480, 86) };
      setRoom((was) => (was.tip === next.tip && was.hello === next.hello ? was : next));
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
      {greetSeen && (
        <div data-elf-hello role="status" className="elf-popout">
          <button type="button" aria-label="Close hello" className="elf-popout-x" onClick={meet}>
            ×
          </button>
          <span className="elf-popout-elf">
            <Elf3D size={170} mood="throw" />
          </span>
          <div className="elf-popout-card">
            <p className="display text-[19px] font-bold">{HELLO}</p>
            <p className="text-[14px] leading-snug">{HELLO_SHORT}</p>
            <p className="text-[14px] leading-snug">{HELLO_PURPOSE}</p>
            {sms && (
              <a href={sms} className="elf-popout-go bg-[#1f7aec] text-white" onClick={meet}>
                💬 Text me on iMessage
              </a>
            )}
            <button type="button" className="elf-popout-go bg-white text-[#1b1b1b]" onClick={() => (meet(), setOpen(true))}>
              Meet me. Step by step help
            </button>
          </div>
        </div>
      )}
      {tipSeen && (
        <button type="button" data-elf-tip className="elf-tip" onClick={() => (meet(), setTip(false), setOpen(true))}>
          <b className="display text-[17px]">{ELF_TIP.title}</b>
          <span className="text-[14px] leading-snug">{ELF_TIP.body}</span>
          <span className="text-[13px] font-extrabold text-[#1f5fbf]">Tap the Elf to start</span>
        </button>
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
