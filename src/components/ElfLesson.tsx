"use client";
// The Elf as a tour guide for one scam text: four clues, one at a time. Shut until someone wants it, so Home stays calm.
import { useState } from "react";
import { LESSON, LESSON_RULE, LESSON_TEXT } from "@/lib/lesson";

export function ElfLesson({ sms }: { sms?: string }) {
  const [step, setStep] = useState(0);
  const done = step >= LESSON.length;
  const clue = LESSON[Math.min(step, LESSON.length - 1)];
  const at = LESSON_TEXT.indexOf(clue.mark);
  return (
    <details data-elf-lesson id="lesson" className="card candy-frame w-full max-w-xl scroll-mt-4 text-left">
      <summary className="flex min-h-12 cursor-pointer items-center gap-3 text-[18px] font-bold">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/web/elf-detective.webp" alt="" width={44} height={60} loading="lazy" className="h-14 w-auto shrink-0" />
        <span>
          Learn to spot a scam
          <span className="block text-[16px] font-semibold text-muted">The Elf shows you four clues. One minute.</span>
        </span>
      </summary>
      <div className="mt-3 flex flex-col gap-4">
        <p data-lesson-text className="rounded-2xl bg-[#e9e9eb] px-4 py-3 text-[20px] leading-snug text-[#1b1b1b]">
          {done ? (
            LESSON_TEXT
          ) : (
            <>
              {LESSON_TEXT.slice(0, at)}
              <mark className="rounded bg-[#ffd54a] px-1 font-bold text-[#1b1b1b]">{clue.mark}</mark>
              {LESSON_TEXT.slice(at + clue.mark.length)}
            </>
          )}
        </p>
        <div aria-live="polite" className="flex flex-col gap-2 text-[19px] leading-snug">
          {done ? (
            <>
              <p className="text-[17px] font-bold text-muted">You found all four clues</p>
              <p className="display text-[26px] leading-tight font-bold">{LESSON_RULE}</p>
              <p>Not sure about a real text? Let the Elf check it with you.</p>
            </>
          ) : (
            <>
              <p className="text-[17px] font-bold text-muted">
                Clue {step + 1} of {LESSON.length}
              </p>
              <p className="display text-[26px] leading-tight font-bold">{clue.title}</p>
              <p>{clue.why}</p>
              <p className="font-bold text-nice-ink">What to do: {clue.do}</p>
            </>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {step > 0 && (
            <button type="button" className="chip min-h-12 border-ink bg-white text-[17px] font-bold text-ink" onClick={() => setStep(done ? 0 : step - 1)}>
              {done ? "Start again" : "Back"}
            </button>
          )}
          {done ? (
            <a href={sms ?? "#scan-top"} className="green-btn no-underline">
              Check a real text
            </a>
          ) : (
            <button type="button" className="green-btn" onClick={() => setStep(step + 1)}>
              {step === LESSON.length - 1 ? "Finish" : "Next clue"}
            </button>
          )}
        </div>
      </div>
    </details>
  );
}
