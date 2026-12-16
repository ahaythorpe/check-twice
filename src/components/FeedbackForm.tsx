"use client";
// v3.8.0 Tell the Elf: a short feedback form at the foot of the home page.
// A score from 1 to 5. a note. and a name if you like. You see your note back
// before you send it. Notes are read by a person. The ones we act on go in What
// we learned with the fix. Nothing is put on the site by itself (v3.15.2).
import Link from "next/link";
import { useState } from "react";
import { NAME_MAX, NOTE_MAX } from "@/lib/feedback-form";

const SCORES = [1, 2, 3, 4, 5];

export function FeedbackForm() {
  const [name, setName] = useState("");
  const [score, setScore] = useState(0);
  const [note, setNote] = useState("");
  const [step, setStep] = useState<"write" | "preview" | "sending" | "sent">("write");
  const [error, setError] = useState("");

  const preview = () => {
    if (!score) return setError("Pick a score from 1 to 5.");
    if (!note.trim()) return setError("Write a few words so the Elf knows what to fix.");
    setError("");
    setStep("preview");
  };
  const send = async () => {
    setStep("sending");
    try {
      const res = await fetch("/api/feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ score, note, name, page: location.pathname }) });
      if (res.ok) return setStep("sent");
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "That did not send. Try again.");
    } catch {
      setError("That did not send. Check your connection and try again.");
    }
    setStep("preview");
  };

  return (
    <section data-no-shortcut id="feedback" data-feedback-form aria-labelledby="feedback-heading" className="card flex w-full max-w-xl flex-col gap-4 p-5 text-left">
      <h2 id="feedback-heading" className="display text-xl font-bold">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/web/elf-detective.webp" alt="" width={56} height={76} loading="lazy" className="mr-2 inline-block h-16 w-auto align-middle" />
        Tell the Elf what to fix
      </h2>
      <p data-feedback-where className="-mt-2 text-[14px] leading-snug">
        Your feedback feeds{" "}
        <Link href="/learned#notes" className="font-bold underline underline-offset-2">
          Feedback
        </Link>
        . When we act on a note it goes there next to the fix.
      </p>
      {step === "sent" ? (
        <p data-feedback-thanks role="status" className="text-[15px] font-semibold">
          Thank you. Your note is in the Elf&apos;s notebook. When we act on it you will see it in{" "}
          <Link href="/learned#notes" className="underline underline-offset-2">
            Feedback
          </Link>
          .
        </p>
      ) : step === "write" ? (
        <>
          <label className="flex flex-col gap-1 text-[14px] font-semibold">
            Your name (optional)
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={NAME_MAX} autoComplete="off" className="rounded-xl border border-line bg-white px-3 py-2.5 text-[16px] font-normal text-[#1a1a1a]" />
          </label>
          <fieldset className="flex flex-col gap-2">
            <legend className="text-[14px] font-semibold">How useful was this? 1 is not at all. 5 is very</legend>
            <div className="mt-2 flex gap-2">
              {SCORES.map((n) => (
                <button key={n} type="button" aria-pressed={score === n} onClick={() => setScore(n)} className={`size-12 flex-1 rounded-xl border-2 text-[17px] font-bold ${score === n ? "border-[#7a1520] bg-[#b3202a] text-white" : "border-line bg-white text-[#1a1a1a]"}`}>
                  {n}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="flex flex-col gap-1 text-[14px] font-semibold">
            What should we improve or add?
            <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={NOTE_MAX} rows={4} className="rounded-xl border border-line bg-white px-3 py-2.5 text-[16px] font-normal text-[#1a1a1a]" />
            <span className="self-end text-[12px] font-normal text-muted">
              {note.length}/{NOTE_MAX}
            </span>
          </label>
          <button type="button" onClick={preview} className="btn btn-check w-full text-[16px]">
            Preview my feedback
          </button>
        </>
      ) : (
        <>
          <div data-feedback-preview className="rounded-xl border border-line bg-white p-3 text-[15px] text-[#1a1a1a]">
            <p className="font-bold">
              {score} out of 5{name.trim() ? ` · ${name.trim()}` : ""}
            </p>
            <p className="mt-1 whitespace-pre-wrap break-words">{note.trim()}</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setStep("write")} disabled={step === "sending"} className="flex-1 rounded-xl border-2 border-line bg-white px-3 py-3 text-[15px] font-bold text-[#1a1a1a]">
              Change it
            </button>
            <button type="button" onClick={send} disabled={step === "sending"} className="btn btn-check flex-1 text-[16px] disabled:opacity-70">
              {step === "sending" ? "Sending" : "Send it"}
            </button>
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="text-[14px] font-semibold text-[#8e0a20]">
          {error}
        </p>
      )}
      <p className="text-[12px] text-muted">No sign-up. Your note and score and name show on this page under Feedback form logs as soon as you send it. Leave the name empty to stay anonymous. Phone numbers and emails are hidden before it is kept.</p>
    </section>
  );
}
