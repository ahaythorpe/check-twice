"use client";
// The scan box: THE product. Paste a text, an email or a link, or add a
// screenshot, and the Elf checks it twice. Calls POST /api/brain; nothing is
// sent to anyone else and nothing is kept.
import { MESSAGE_MAX } from "@/lib/limits";
import { nextLast } from "@/lib/webchat";
import { effectiveCountry, useTheme } from "./CountryPill";
import { browserCountry } from "@/lib/country";
import { gifOnce, gifStill } from "@/lib/art";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { askBrain } from "@/lib/ask-brain";
import type { CheckResult } from "@/lib/brain";
import { chipsFor } from "@/lib/samples";
import { planId, startFresh } from "@/lib/plan-progress";
import { VerdictCard } from "./VerdictCard";
import { ThinkingBar } from "./ThinkingBar";
import { reasoning } from "@/lib/reasoning";

type Scan = CheckResult & { scanned_text?: string };
const NO_SCREENSHOTS =
  "The Elf couldn't read the words in that picture. Type or paste them instead.";

// Shrink a screenshot in the browser (longest side 1280px, JPEG) so the upload is small and quick.
// The free screenshot reader (Tesseract). It runs in the person's own browser,
// loaded only when a picture is added: the picture is never uploaded.
async function readInBrowser(file: File): Promise<string> {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng");
  try {
    const { data } = await worker.recognize(file);
    return data.text.replace(/[ \t]+\n/g, "\n").trim();
  } finally {
    await worker.terminate();
  }
}

async function toDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function ScanBox({
  canReadImages = false,
}: {
  canReadImages?: boolean;
}) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Scan | null>(null);
  const verdictAt = useRef<HTMLDivElement>(null);
  const [scanned, setScanned] = useState(""); // the message the result is about
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [thinking, setThinking] = useState<{ result: Scan; step: number } | null>(null);
  const skip = useRef<() => void>(() => {});
  const [dragging, setDragging] = useState(false);
  const calm = useReducedMotion();
  const [peek, setPeek] = useState(true);
  const country = useTheme(); // the sample chips match where you are
  const [scans, setScans] = useState(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);

  // Awake: run whatever was tapped or typed while the page was still loading.
  useEffect(() => {
    const w = window as Window & { __awake?: boolean; __sample?: string; __check?: number };
    w.__awake = true;
    const early = w.__sample ?? (w.__check ? textarea.current?.value : undefined);
    w.__sample = w.__check = undefined;
    if (early === undefined) return;
    const run = setTimeout(() => {
      setText(early);
      check(early);
    });
    return () => clearTimeout(run);
    // Once. on waking.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch the stamping GIF ahead of the first check so it plays from frame one.
  useEffect(() => {
    new Image().src = "/art/gif/elf-stamp.gif";
  }, []);

  // A demo card elsewhere on the page asks for a check: same flow as a sample chip.
  useEffect(() => {
    const onDemo = (e: Event) => {
      const message = String((e as CustomEvent<string>).detail ?? "").slice(0, MESSAGE_MAX);
      if (!message.trim()) return;
      setText(message);
      scan({ text: message });
    };
    window.addEventListener("elf:scan", onDemo);
    return () => window.removeEventListener("elf:scan", onDemo);
  });

  // "Do you know who sent this?" The answer goes to the same brain as the chat,
  // and the card is stamped again with the new verdict.
  async function answer(reply: "KNOWN" | "UNKNOWN") {
    if (!result) return;
    try {
      const next = await askBrain({ text: reply, last: nextLast(result), country: effectiveCountry() });
      setResult({ ...result, verdict: next.verdict, scam_type: next.verdict === "NICE" ? "none" : result.scam_type, villain: undefined, ask: undefined, change: undefined, score: undefined, risk: undefined, ...(next.verdict === "NICE" ? { next_step: "If it asks for money or details check with them another way first." } : {}), followup: next.reply });
      window.dispatchEvent(new CustomEvent("elf:result", { detail: next.verdict }));
    } catch {
      // the question stays up; nothing is lost
    }
  }

  async function scan(body: { text: string } | { image: string }) {
    setBusy(true);
    setPeek(false); // the peek plays once, on load. Never again after a scan
    setScans((n) => n + 1); // a new address each scan so the play-once GIF starts from its first frame
    setError(null);
    setResult(null);
    // Give the Elf time to inspect and slam the stamp (skipped for reduced motion).
    const show = new Promise((done) => setTimeout(done, calm ? 0 : 1400));
    try {
      const data = await askBrain({ ...body, country: effectiveCountry(), hint: browserCountry() });
      // STOP is an opt out, not a message to stamp (a tester, 21 Dec: it got a NICE verdict).
      if (data.command === "OPTOUT") {
        setResult(null);
        setText("");
        setError(data.reply);
        return;
      }
      // The working. one finding at a time (a tester. 18 Dec). No waiting for people who ask for less motion.
      if (!calm) {
        let skipped = false;
        const stop = new Promise<void>((done) => (skip.current = () => ((skipped = true), done())));
        for (let step = 1; step <= reasoning(data).length && !skipped; step++) {
          setThinking({ result: data, step });
          await Promise.race([new Promise((done) => setTimeout(done, 420)), stop]);
        }
      }
      await show;
      if (data.scanned_text) setText(data.scanned_text);
      setScanned(data.scanned_text ?? ("text" in body ? body.text : ""));
      startFresh(planId(data.reply));
      setResult(data);
      window.dispatchEvent(new CustomEvent("elf:result", { detail: data.verdict })); // the guided tour listens
      // v3.9.0: bring the verdict to the top of the screen (a tester. 16 Dec: "the verdict lands below the fold").
      requestAnimationFrame(() => verdictAt.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }));
    } catch (e) {
      setResult(null);
      setError(
        e instanceof Error
          ? e.message
          : "My magnifying glass fogged up. Send it again?",
      );
    } finally {
      setBusy(false);
      setThinking(null);
    }
  }

  const check = (message: string) => {
    if (message.trim()) return scan({ text: message });
    // Nothing to check yet: say what to do rather than showing a dead button.
    setError("My desk is empty. Paste a message first or tap a sample above.");
    textarea.current?.focus();
  };

  async function addScreenshot(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    try {
      if (canReadImages) return await scan({ image: await toDataUrl(file) });
      // No AI key on the server: read the words here, then run the normal check on them.
      setBusy(true);
      setError(null);
      setResult(null);
      const words = (await readInBrowser(file)).slice(0, MESSAGE_MAX);
      if (words.replace(/\s/g, "").length < 12) {
        setBusy(false);
        return setError(NO_SCREENSHOTS);
      }
      setText(words);
      await scan({ text: words });
    } catch {
      setBusy(false);
      setError(
        "The Elf couldn't open that picture. Type or paste the words from it instead.",
      );
    }
  }

  async function pasteFromClipboard() {
    try {
      const pasted = await navigator.clipboard.readText();
      if (pasted.trim()) {
        setText(pasted.slice(0, MESSAGE_MAX));
        return;
      }
    } catch {
      // The browser said no: fall through and let them paste by hand.
    }
    textarea.current?.focus();
  }

  return (
    <section
      aria-labelledby="scan-heading"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        addScreenshot(e.dataTransfer.files[0]);
      }}
      className={`card flex w-full max-w-xl flex-col gap-2.5 text-left transition-shadow ${dragging ? "ring-4 ring-gold" : ""}`}
    >
      <h2 id="scan-heading" className="sr-only">
        Scan a message
      </h2>
      {/* The Detective Elf stands on the box. While it scans, it swaps to the
          magnifying-glass pose and lifts the glass over the message. */}
      <span
        aria-hidden
        data-state={
          result ? (result.verdict === "NAUGHTY" ? "naughty" : "done") : "idle"
        }
        className={`elf-desk pointer-events-none absolute -top-9 right-3 z-10 h-[5.75rem] sm:-top-16 sm:right-5 sm:h-32 ${peek ? "elf-peek" : ""} ${busy ? "opacity-0" : ""}`}
      />
      {/* Motion moment 1: a gold halo glows up behind the Elf as he peeks in (300 to 800 ms). Once per page load. */}
      {peek && <span aria-hidden className="elf-halo pointer-events-none absolute -top-8 right-1 z-0 size-24 rounded-full sm:-top-14 sm:right-4 sm:size-32" />}
      {/* While a check runs: Bella's stamping GIF (inspect, gasp, raise, slam),
          standing exactly where the Elf stands. Reduced motion keeps a still Elf. */}
      {busy &&
        (calm ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            aria-hidden
            src={gifStill("elf-stamp")}
            alt=""
            width={266}
            height={533}
            className="pointer-events-none absolute -top-9 right-3 z-10 h-[5.75rem] w-auto object-contain drop-shadow-[0_6px_8px_rgb(0_0_0/0.35)] sm:-top-16 sm:right-5 sm:h-32"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            aria-hidden
            data-elf-stamp
            src={`${gifOnce("elf-stamp")}?scan=${scans}`}
            alt=""
            width={266}
            height={533}
            className="pointer-events-none absolute -top-9 right-3 z-10 h-[5.75rem] w-auto object-contain drop-shadow-[0_6px_8px_rgb(0_0_0/0.35)] sm:-top-16 sm:right-5 sm:h-32"
          />
        ))}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          check(textarea.current?.value ?? text); // what is in the box. even if typed before the page woke
        }}
        className="flex flex-col gap-2.5"
      >
        <label
          htmlFor="msg"
          className="display text-lg leading-tight font-semibold"
        >
          Paste the message here
        </label>
        <div
          className={`relative overflow-hidden rounded-2xl ${busy ? "ring-2 ring-gold" : ""}`}
        >
          <textarea
            id="msg"
            ref={textarea}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onPaste={(e) => {
              const image = [...e.clipboardData.files].find((f) =>
                f.type.startsWith("image/"),
              );
              if (image) {
                e.preventDefault();
                addScreenshot(image);
              }
            }}
            maxLength={MESSAGE_MAX}
            rows={2}
            placeholder="A text, an email, a link, or a screenshot"
            className="block min-h-[4.75rem] w-full resize-none rounded-2xl border-2 border-dashed border-line bg-white p-3 text-[16px] placeholder:text-muted"
          />
          {/* Gold scan beam: two sweeps across the pasted text while the Elf inspects. */}
          {busy && !calm && (
            <motion.span
              aria-hidden
              data-scan-beam
              className="pointer-events-none absolute inset-y-0 left-0 w-2/5 bg-[linear-gradient(90deg,transparent,rgb(242_193_78/0.75),rgb(255_244_200/0.95),rgb(242_193_78/0.75),transparent)] mix-blend-multiply"
              initial={{ x: "-110%" }}
              animate={{ x: "260%" }}
              transition={{
                duration: 0.7,
                ease: "easeInOut",
                repeat: 1,
                repeatType: "loop",
              }}
            />
          )}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={pasteFromClipboard}
            className="chip flex-1 justify-center border-ink bg-white"
          >
            <span aria-hidden>📋</span> Paste
          </button>
          {/* Always works: the words are read in the browser, or by the server's AI when a key is set. */}
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="chip flex-1 justify-center border-ink bg-white"
          >
            <span aria-hidden>🖼</span> Screenshot
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => addScreenshot(e.target.files?.[0])}
          />
        </div>
        <p className="-mb-1 text-[13px] font-semibold text-muted">
          Nothing to paste? Try a sample (10 seconds):
        </p>
        <div
          className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible"
          role="group"
          aria-label="Sample scams"
        >
          {chipsFor(country ?? undefined).map((s) => (
            <button
              key={s.label}
              type="button"
              data-sample={s.text}
              onClick={() => {
                setText(s.text);
                check(s.text);
              }}
              className="chip shrink-0"
              style={{
                borderColor: s.colour,
                background: `${s.colour}1f`,
                boxShadow: `0 0 12px ${s.colour}40`,
              }}
            >
              <span
                aria-hidden
                className="size-2.5 rounded-full"
                style={{ background: s.colour }}
              />
              {s.label}
            </button>
          ))}
        </div>
        <button
          type="submit"
          data-check
          disabled={busy}
          className="btn btn-check w-full text-[17px] disabled:opacity-70"
        >
          {busy ? "🔎 Elf inspecting..." : "Check it twice"}
        </button>
      </form>
      {error && (
        <p role="alert" className="text-sm font-semibold text-naughty">
          {error}
        </p>
      )}
      {busy && !calm && <ThinkingBar result={thinking?.result ?? null} step={thinking?.step ?? 0} onSkip={() => skip.current()} />}
      <div ref={verdictAt} data-verdict-at className="scroll-mt-3">
        {result && <VerdictCard result={result} message={scanned} onAnswer={answer} />}
      </div>
    </section>
  );
}
