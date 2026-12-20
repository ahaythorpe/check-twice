"use client";
// Shown in the answer's place the moment a check starts, until the card lands.
import { useEffect, useState } from "react";
import { earlyLook } from "@/lib/early-look";
import { ElfScene3D } from "./ElfScene3D";

export function CheckingNow({ text }: { text: string }) {
  const look = earlyLook(text);
  // Santa's Mail Room is the loading sign (Bella. 20 Dec). It starts a moment in, so a quick check never loads it.
  const [mail, setMail] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setMail(true), 600);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <section data-checking-now role="status" aria-live="polite" className="rounded-2xl bg-[#fbefc9] p-4 text-ink ring-2 ring-ink">
      <p className="flex items-center gap-2 text-[18px] font-extrabold">
        <span aria-hidden className="flex gap-1">
          <i className="typing-dot" />
          <i className="typing-dot [animation-delay:0.15s]" />
          <i className="typing-dot [animation-delay:0.3s]" />
        </span>
        The Elf is checking it
      </p>
      <p data-checking-warn className="mt-1 text-[16px] leading-snug font-bold">Don&apos;t tap any link or reply while it checks.</p>
      {mail && (
        <div data-mail-loading className="mx-auto mt-2 w-full max-w-[16rem]">
          <ElfScene3D scene="mail" caption="Your message is in Santa's Mail Room." />
        </div>
      )}
      {look.worried && (
        <div data-first-look className="mt-2">
          <p className="text-xs font-bold tracking-wider text-ink/70 uppercase">First look. More is coming</p>
          <ul className="mt-1 flex flex-col gap-1 text-[16px] leading-snug font-semibold">
            {look.signs.map((s) => (
              <li key={s} className="flex gap-2">
                <span aria-hidden>⚠️</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
