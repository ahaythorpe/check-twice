"use client";
// The Elf for this step and a small window that says how to do it. Links open in
// a new tab. Closing the window leaves you on the same step.
import { useRef } from "react";
import { characterArt } from "@/lib/art";
import type { How } from "@/lib/step-how";

export function ShowMeHow({ how, title }: { how: How; title: string }) {
  const box = useRef<HTMLDialogElement>(null);
  return (
    <>
      <p className="mt-2 flex items-center gap-2 text-[13px] font-bold">
        <span aria-hidden className="size-9 shrink-0 rounded-full border-2 border-gold bg-white bg-no-repeat" style={{ backgroundImage: `url(${characterArt(how.face)})`, backgroundSize: "165%", backgroundPosition: "50% 12%" }} />
        {how.elf} has this one.
        <button type="button" data-show-how className="chip ml-auto min-h-11 border-ink bg-white text-[14px] font-bold" onClick={() => box.current?.showModal()}>
          Show me how
        </button>
      </p>
      <dialog ref={box} data-how aria-label={`How to: ${title}`} className="m-auto w-[min(92vw,26rem)] rounded-3xl border-0 bg-[#fff8ee] p-5 text-left text-ink shadow-2xl backdrop:bg-black/60" onClick={(e) => e.target === box.current && box.current?.close()}>
        <h5 className="text-[19px] leading-tight font-bold">{title}</h5>
        <ol className="mt-3 flex list-decimal flex-col gap-3 pl-5 text-[16px] leading-relaxed">
          {how.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        {how.links.length > 0 && (
          <p className="mt-4 flex flex-col gap-2">
            {how.links.map((a) => (
              <a key={a.href} href={a.href} {...(a.href.startsWith("tel:") ? {} : { target: "_blank", rel: "noopener noreferrer" })} className="chip min-h-11 justify-center border-ink bg-[#f6e3a6] text-[15px] font-bold underline">
                {a.label}
              </a>
            ))}
          </p>
        )}
        <button type="button" data-how-close className="chip mt-4 min-h-12 w-full justify-center border-ink bg-[#1f6b3a] text-[15px] font-bold text-white" onClick={() => box.current?.close()}>
          Back to my step
        </button>
      </dialog>
    </>
  );
}
