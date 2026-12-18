"use client";
// "Check a message" (v3.13.0. a tester on 16 Dec: the scan box sits far down a
// long page). It is under the theme cards at the top. Once that one scrolls away a
// small copy follows along at the top of the screen. It goes away while the scan
// box or the feedback form is on screen so it never covers the box. the verdict or the form.
import { useEffect, useState } from "react";

function Glass() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

// With a mouse and keyboard the cursor lands in the box. On a phone that would throw the keyboard over it.
const ready = () => {
  if (window.matchMedia("(pointer: fine)").matches) document.getElementById("chat-msg")?.focus({ preventScroll: true });
};

export function CheckShortcut() {
    const [follow, setFollow] = useState(false);
  useEffect(() => {
    const box = document.getElementById("scan-top");
    const start = document.querySelector("[data-start]"); // it waits until START has scrolled away (v3.16.5)
    if (!start || !box) return;
    const seen = new Map<Element, boolean>([[start, true], [box, false]]);
    for (const el of document.querySelectorAll("[data-no-shortcut]")) seen.set(el, false);
    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target, e.isIntersecting);
      setFollow(![...seen.values()].some(Boolean));
    });
    for (const el of seen.keys()) watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <>
      <a href="#scan-top" data-check-shortcut onClick={ready} className="check-shortcut w-full">
        <Glass /> Check a message
      </a>
      {follow && (
        <a href="#scan-top" data-check-follow onClick={ready} className="check-shortcut check-shortcut-follow">
          <Glass /> Check a message
        </a>
      )}
    </>
  );
}
