"use client";
// Meet the Naughty List on Progress (Bella. 17 Dec): every face with its name.
// Press the button and each one says hello in turn. Tap any face to hear them.
import { useEffect, useState } from "react";
import cast from "../../data/cast.json";

export function CastParade({ faces }: { faces: { slug: string; src?: string }[] }) {
  const [at, setAt] = useState(-1);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => (at + 1 < faces.length ? setAt(at + 1) : setPlaying(false)), 4000);
    return () => clearTimeout(t);
  }, [playing, at, faces.length]);
  const name = (slug: string) => cast.characters.find((c) => c.slug === slug)?.name ?? slug;
  const on = faces[at];
  return (
    <div data-cast-parade className="flex flex-col gap-3">
      <button type="button" data-meet-list className="btn btn-check w-full text-[16px]" onClick={() => (playing ? setPlaying(false) : (setAt(0), setPlaying(true)))}>
        {playing ? "Stop" : "Meet the Naughty List"}
      </button>
      {on && (
        <p key={on.slug} aria-live="polite" className="candy-frame card animate-pop flex items-center gap-3 !p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={on.src} alt="" width={96} height={96} className="size-24 shrink-0 object-contain" />
          <span className="text-[17px] leading-relaxed">
            <b className="block">{name(on.slug)}</b>“{HELLOS[on.slug] ?? cast.phrases.find((x) => x.character === on.slug)?.text}”
          </span>
        </p>
      )}
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-8">
        {faces.map((f, i) => (
          <li key={f.slug}>
            <button type="button" aria-label={`${name(f.slug)}. Tap to hear from them.`} onClick={() => (setPlaying(false), setAt(i))} className={`flex w-full flex-col items-center gap-1 rounded-2xl border-[3px] p-1.5 text-center ${i === at ? "border-gold bg-gold/25" : "border-transparent"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.src} alt="" width={84} height={84} loading="lazy" className="size-20 object-contain" />
              <span className="text-[12px] leading-tight font-bold">{name(f.slug)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const HELLOS: Record<string, string> = {
  santa: "I check my list twice. You should check your texts twice too.",
  "porch-pirate": "I only borrow parcels. Forever.",
  "bin-chicken": "I went through your bins. Now I would like your card number.",
  "postie-elf": "A real postie never asks for two dollars by text. Trust me. I have the hat.",
  "card-shark": "Just read me the little code. All six tiny numbers.",
  "father-christmas": "In my day a scam arrived by sleigh. Much slower. Very polite.",
  krampus: "I run the naughty department. We are always hiring.",
  catfish: "Hi Mum. New number. Same fish.",
  "sheriff-elf": "Hands off that link partner.",
  "drop-bear": "Your refund is up this tree. Come a bit closer.",
  "snake-oil-snake": "Quadruple your money. Ssssimply send it all to me.",
  "parcel-fox": "Your parcel is stuck. Only I can unstick it. For a small fee.",
  "tax-weasel": "The tax office owes you money. It asked me to hold your password.",
  "world-santa": "I deliver everywhere. I never text for a delivery fee.",
  "chip-thief-seagull": "You have won a prize. Pay me in chips.",
  "nerd-elf": "Actually that link ends in the wrong place. I checked. Twice.",
};
