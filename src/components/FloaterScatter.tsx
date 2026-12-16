"use client";
// v3.7.0 Elf Alive: when a verdict lands the floating characters scatter to
// the edges then drift back. VerdictCard sends a "ct:verdict" event. This only
// adds and removes one class: no re-render. Skipped for reduced motion.
import { useEffect } from "react";

export const VERDICT_EVENT = "ct:verdict";
const SCATTER_MS = 1600;

export function FloaterScatter() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const onVerdict = () => {
      const box = document.querySelector(".floaters");
      if (!box) return;
      box.classList.add("floaters-scatter");
      clearTimeout(timer);
      timer = window.setTimeout(() => box.classList.remove("floaters-scatter"), SCATTER_MS);
    };
    window.addEventListener(VERDICT_EVENT, onVerdict);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(VERDICT_EVENT, onVerdict);
    };
  }, []);
  return null;
}
