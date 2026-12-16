"use client";
// How it works. in a popup: three steps. the five Elf agents and the promises.
// Opened from the home page and from the Ask the Elf panel. A native dialog
// keeps the focus inside. Esc closes it and the focus goes back to the button.
import { useRef } from "react";
import { HOW_AGENTS, HOW_STEPS, PROMISES, TEXT_FIRST } from "@/lib/how-it-works";

export function HowItWorksSheet({ className }: { className: string }) {
  const box = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" data-how-open aria-haspopup="dialog" className={className} onClick={() => box.current?.showModal()}>
        How it works
      </button>
      <dialog ref={box} data-how-sheet aria-labelledby="how-sheet-title" className="ask-panel" onClick={(e) => e.target === box.current && box.current?.close()}>
        <div className="ask-panel-body text-left">
          <div className="flex items-start justify-between gap-3">
            <h2 id="how-sheet-title" className="display text-[1.35rem] leading-tight font-bold">
              How it works
            </h2>
            <button type="button" aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full text-2xl leading-none" onClick={() => box.current?.close()}>
              ×
            </button>
          </div>
          <ol className="flex flex-col gap-2">
            {HOW_STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-3 text-[16px] font-bold">
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-[#b3202a] text-white">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
          <div className="rounded-2xl bg-white p-3 ring-1 ring-[#ead9b4]">
            <h3 className="text-[14px] font-bold">The five Elf agents</h3>
            <ul className="mt-1 flex flex-col gap-1 text-[14px] leading-snug">
              {HOW_AGENTS.map((a) => (
                <li key={a.id}>
                  <strong>{a.name}</strong>: {a.does}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-[14px] leading-snug">
            <strong>Text first.</strong> {TEXT_FIRST}
          </p>
          <p className="text-[13px] font-semibold text-[#5b4a2c]">{PROMISES}</p>
        </div>
      </dialog>
    </>
  );
}
