"use client";
// A one line verdict that stays at the top of the screen while the long card is scrolled
// (a tester, 20 Dec: "the card is long, pin a one line verdict at the top for older users who won't scroll").
// It only shows once the big stop line has scrolled away and the card is still on screen.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { CheckResult } from "@/lib/brain";
import { stopLine } from "@/lib/stop-line";

export function pinnedText(result: Pick<CheckResult, "verdict" | "scam_type">): { word: string; line: string; tone: "stop" | "pause" | "nice" } {
  const stop = stopLine(result);
  if (result.verdict === "NAUGHTY") return { word: "NAUGHTY", line: stop?.line ?? "DO NOT TAP. DO NOT PAY.", tone: "stop" };
  if (result.verdict === "NOT_SURE") return { word: "NOT SURE", line: "Check another way first.", tone: "pause" };
  return { word: "NICE", line: "No warning signs. Still check if it asks for money.", tone: "nice" };
}

const TONE = { stop: "bg-[#b3202a] text-white", pause: "bg-[#f6c453] text-[#2a1600]", nice: "bg-[#1e7a4a] text-white" } as const;

export function PinnedVerdict({ result, cardId }: { result: Pick<CheckResult, "verdict" | "scam_type">; cardId: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const card = document.getElementById(cardId);
      if (!card) return setShow(false);
      const head = card.querySelector("[data-guide=stamp]") ?? card.firstElementChild;
      const cr = card.getBoundingClientRect();
      const hr = head?.getBoundingClientRect();
      // the headline has gone off the top and the card has not yet gone
      setShow(!!hr && hr.bottom < 40 && cr.bottom > 160);
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(look);
    };
    soon();
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
      cancelAnimationFrame(frame);
    };
  }, [cardId]);
  if (!show || typeof document === "undefined") return null;
  const t = pinnedText(result);
  return createPortal(
    // Repeats what the card already says, so it is hidden from screen readers.
    <p data-pinned-verdict aria-hidden="true" className={`pinned-verdict ${TONE[t.tone]}`}>
      <b>{t.word}.</b> <span>{t.line}</span>
    </p>,
    document.body,
  );
}
