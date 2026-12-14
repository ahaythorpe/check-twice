"use client";
// Motion moment 5 (docs/design/motion-notes.html): the villain gets CAUGHT.
// 1.2 s in all, after the seal has landed. The sticker slides in from the right
// (0 to 450 ms: x +120% to 0 and 12 to -4 degrees, out-soft) and wobbles to
// rest (-4 to -2 degrees, 450 to 600 ms). Bella's gold CAUGHT ONE GIF starts at
// 600 ms tilted -14 degrees over the sticker. It is blank for 120 ms and lands
// at 1020 ms, where the sticker jolts 2 px (1020 to 1170 ms).
// Reduced motion: sticker and stamp already in place, the stamp as its still, one 200 ms fade.
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { castFor, type CastCountry, type Villain } from "@/lib/villains";
import { gifOnce, gifStill, villainSlug } from "@/lib/art";
import { CharacterArt } from "./CharacterArt";

const OUT_SOFT = [0.22, 1, 0.36, 1] as const;
const CHAIN_DELAY_S = 2; // the card's chain: the reasons write in, the seal lands, then this
let plays = 0;

export function VillainCaught({ villain, calm, country = "AU" }: { villain: Villain; calm: boolean; country?: CastCountry }) {
  const [play] = useState(() => ++plays);
  // Good versus bad: the villain makes an excuse and that country's Santa answers. A different pair each time.
  const santa = castFor(country).santa;
  const [pick] = useState(() => play);
  const excuses = villain.excuses?.length ? villain.excuses : [villain.excuse];
  const excuse = excuses[pick % excuses.length];
  const comeback = santa.comebacks[pick % santa.comebacks.length];
  const [stamp, setStamp] = useState(calm);
  useEffect(() => {
    if (calm) return;
    const t = setTimeout(() => setStamp(true), (CHAIN_DELAY_S + 0.6) * 1000);
    return () => clearTimeout(t);
  }, [calm]);

  return (
    <motion.div
      data-villain
      className="relative flex items-end gap-2 self-start"
      initial={calm ? { opacity: 0 } : { x: "120%", rotate: 12, y: 0 }}
      animate={calm ? { opacity: 1 } : { x: 0, rotate: [12, -4, -2, -2, -2], y: [0, 0, 0, 2, 0] }}
      transition={
        calm
          ? { duration: 0.2 }
          : {
              x: { delay: CHAIN_DELAY_S, duration: 0.45, ease: OUT_SOFT },
              rotate: { delay: CHAIN_DELAY_S, duration: 1.17, times: [0, 0.385, 0.513, 0.872, 1], ease: "easeOut" },
              y: { delay: CHAIN_DELAY_S, duration: 1.17, times: [0, 0.385, 0.872, 0.936, 1] },
            }
      }
    >
      {/* Bella's picture of the villain. Until she has drawn it: a clear "Art coming" card, never an emoji. */}
      <CharacterArt slug={villain.sticker ? villain.sticker.replace(/\.[a-z]+$/, "") : villainSlug(villain.key)} name={villain.name} size={88} className="drop-shadow-[0_3px_4px_rgb(0_0_0/0.35)]" />
      <p className="rounded-xl border-2 border-ink bg-gold py-1.5 pr-12 pl-3 text-sm font-bold text-ink shadow-[3px_3px_0_var(--ink)]">
        <span className="mr-1.5 rounded bg-naughty px-1.5 py-0.5 text-[10px] tracking-wider text-white uppercase">Caught</span>
        {villain.trick}
        {excuse && (
          <span data-excuse className="block text-xs font-medium italic">
            {villain.name}: “{excuse}”
          </span>
        )}
        {comeback && (
          <span data-comeback className="mt-1 flex items-center gap-1.5 text-xs font-bold not-italic">
            <CharacterArt slug={santa.slug} name={santa.name} size={28} />
            <span>
              {santa.name}: “{comeback}”
            </span>
          </span>
        )}
      </p>
      {stamp && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          aria-hidden
          data-caught-stamp
          src={calm ? gifStill("seal-caught-one") : `${gifOnce("seal-caught-one")}?caught=${play}`}
          alt=""
          width={56}
          height={56}
          className="absolute -top-4 -right-4 size-14 -rotate-[14deg] object-contain drop-shadow-[0_3px_4px_rgb(0_0_0/0.35)]"
        />
      )}
    </motion.div>
  );
}
