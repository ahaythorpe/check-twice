"use client";
// A down arrow on Home that jumps to the next part of the page (a builder. 17 Dec).
import { useEffect, useState } from "react";

const PARTS = "main section[aria-labelledby], main header[aria-label], main details.drawer, main footer";
const next = () => [...document.querySelectorAll<HTMLElement>(PARTS)].find((e) => e.checkVisibility() && e.getBoundingClientRect().top > 120);

export function NextSection() {
  const [more, setMore] = useState(true);
  useEffect(() => {
    // Not inside another page: the arrow sat on top of the verdict in the embedded view (a builder. 18 Dec).
    if (window.self !== window.top) {
      queueMicrotask(() => setMore(false));
      return;
    }
    const look = () => setMore(Boolean(next()) && innerHeight + scrollY < document.documentElement.scrollHeight - 40);
    addEventListener("scroll", look, { passive: true });
    return () => removeEventListener("scroll", look);
  }, []);
  if (!more) return null;
  const go = () => next()?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  return (
    <button type="button" data-next-section onClick={go} className="next-section" aria-label="Jump to the next section">
      <span aria-hidden>↓</span>
    </button>
  );
}
