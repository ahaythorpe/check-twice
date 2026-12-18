"use client";
// Guided first run: a small bar in the page. under the START button. that leads a new
// visitor through five steps. "Lead me" does the next step for them. It can be
// dismissed, and progress is saved in this browser only.
import { useEffect, useState, useSyncExternalStore } from "react";
import { FRESH, GUIDE_KEY, GUIDE_STEPS, SHARE_TEXT, advance, parseGuide, type GuideState } from "@/lib/guide";
import { SAMPLE_SCAMS } from "@/lib/samples";

const CHANGED = "nn-guide-changed";
const subscribe = (fn: () => void) => {
  window.addEventListener("storage", fn);
  window.addEventListener(CHANGED, fn);
  return () => {
    window.removeEventListener("storage", fn);
    window.removeEventListener(CHANGED, fn);
  };
};
const readRaw = () => {
  try {
    return localStorage.getItem(GUIDE_KEY) ?? "";
  } catch {
    return ""; // private mode: the tour still works, it just isn't remembered
  }
};
function save(next: GuideState) {
  try {
    localStorage.setItem(GUIDE_KEY, JSON.stringify(next));
  } catch {
    // nothing to do
  }
  window.dispatchEvent(new Event(CHANGED));
}

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function show(selector: string) {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return false;
  for (let d = el.closest("details"); d; d = d.parentElement?.closest("details") ?? null) d.open = true;
  for (let box = el.closest("details"); box; box = box.parentElement?.closest("details") ?? null) box.open = true; // the tour can point inside Show the details
  el.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "center" });
  el.classList.add("guide-glow");
  setTimeout(() => el.classList.remove("guide-glow"), 1400);
  return true;
}

export function GuideBar() {
  // null on the server and before hydration, so the bar never flashes for someone who dismissed it.
  const raw = useSyncExternalStore<string | null>(subscribe, readRaw, () => null);
  const [note, setNote] = useState("");
  const state = raw === null ? null : parseGuide(raw);

  // Doing a step yourself counts: any check moves you past "try a sample".
  useEffect(() => {
    const onResult = () => {
      const now = parseGuide(readRaw());
      if (now.step < 1) save(advance(now, 0));
    };
    window.addEventListener("elf:result", onResult);
    return () => window.removeEventListener("elf:result", onResult);
  }, []);

  if (!state || state.dismissed) return null;
  const done = state.step >= GUIDE_STEPS.length;
  const current = GUIDE_STEPS[Math.min(state.step, GUIDE_STEPS.length - 1)];

  async function lead() {
    const s = parseGuide(readRaw());
    setNote("");
    if (current.key === "sample") {
      window.dispatchEvent(new CustomEvent("elf:scan", { detail: SAMPLE_SCAMS[0].text }));
      document.getElementById("scan-top")?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
      return save(advance(s, 0));
    }
    if (current.key === "stamp" || current.key === "why") {
      if (!show(`[data-guide="${current.key}"]`)) {
        // No result on the page (they came back later): run the sample first.
        window.dispatchEvent(new CustomEvent("elf:scan", { detail: SAMPLE_SCAMS[0].text }));
        document.getElementById("scan-top")?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
        return setNote("Checking a sample first. Tap Lead me again in a moment.");
      }
      return save(advance(s, current.key === "stamp" ? 1 : 2));
    }
    if (current.key === "text") {
      show("[data-start]");
      setNote("Tap the red button on an iPhone, or use the chat link further down.");
      return save(advance(s, 3));
    }
    // share
    const url = window.location.origin;
    try {
      if (navigator.share) await navigator.share({ text: SHARE_TEXT, url });
      else {
        await navigator.clipboard.writeText(`${SHARE_TEXT} ${url}`);
        setNote("Copied. Paste it into your family chat.");
      }
      save(advance(s, 4));
    } catch {
      setNote("No worries. You can share it any time.");
    }
  }

  return (
    <aside aria-label="Guided tour" data-guide-bar className="flex w-full max-w-xl justify-center">
      <div className="flex w-full max-w-xl flex-col gap-1 rounded-2xl border border-gold/60 bg-[#0b2a20]/95 px-3 py-2 text-snow shadow-[0_4px_14px_rgb(0_0_0/0.3)]">
        <div className="flex items-center gap-2">
          <p className="min-w-0 flex-1 text-[13px] leading-tight font-bold">
            {done ? (
              <span>5/5 · You&apos;re an Elf&apos;s helper now. Tap the cross to put this away</span>
            ) : (
              <>
                <span className="text-gold">NEXT · {state.step + 1}/5</span> · {current.label}
              </>
            )}
          </p>
          {!done && (
            <button type="button" onClick={lead} className="min-h-11 shrink-0 rounded-full bg-gold px-4 text-[14px] font-extrabold text-ink active:scale-95">
              Lead me ▸
            </button>
          )}
          <button type="button" onClick={() => save({ ...(state ?? FRESH), dismissed: true })} aria-label="Close the guided tour" className="grid size-11 shrink-0 place-items-center rounded-full text-lg text-snow/80 hover:text-snow">
            ✕
          </button>
        </div>
        {/* Five dots: where you are. */}
        <ol aria-hidden className="flex gap-1">
          {GUIDE_STEPS.map((g, i) => (
            <li key={g.key} className={`h-1 flex-1 rounded-full ${i < state.step ? "bg-gold" : "bg-white/20"}`} />
          ))}
        </ol>
        <p role="status" className={note ? "text-[12px] text-snow/90" : "sr-only"}>
          {note}
        </p>
      </div>
    </aside>
  );
}
