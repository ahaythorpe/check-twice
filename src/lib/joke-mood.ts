"use client";
// Is this a moment for a joke? Never after someone says they tapped or paid: they get the warm line for the rest of the visit.
// Calm view and Reduce Motion get the plain tip with no joke and nothing moving.
import { useSyncExternalStore } from "react";

export type Mood = "jokes" | "tips" | "warm";
let hurt = false;
const hear = new Set<() => void>();

export function noteHurt() {
  hurt = true;
  hear.forEach((f) => f());
}

export function moodNow(): Mood {
  if (hurt) return "warm";
  const calm = document.documentElement.dataset.fun !== "1" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return calm ? "tips" : "jokes";
}

function subscribe(f: () => void) {
  hear.add(f);
  const seen = new MutationObserver(f);
  seen.observe(document.documentElement, { attributes: true, attributeFilter: ["data-fun"] });
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  motion.addEventListener("change", f);
  return () => {
    hear.delete(f);
    seen.disconnect();
    motion.removeEventListener("change", f);
  };
}
export const useMood = () => useSyncExternalStore(subscribe, moodNow, () => "jokes" as Mood);
