"use client";
// The duel: good versus bad. After the seal lands on a NAUGHTY verdict the
// villain slides in and gets CAUGHT (motion notes. moment 5). It jumps with
// fright as the gold stamp lands and blurts an excuse. Then that country's
// Santa strides in. swings his stamp and answers. Under 2 s in all. A tap
// anywhere on the card skips to the end. Nothing loops afterwards.
// Timeline from the start (ms): slide in 0 to 450. wobble 450 to 600. CAUGHT
// stamp GIF from 600 (lands 1020). fright hop 1020 to 1300. excuse pops 1100.
// Santa in 1250 to 1600. stamp swing 1600 to 1850. comeback pops 1700 to 2000.
// Reduced motion: everything already in place. one 200 ms fade.
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { castFor, type CastCountry, type Villain } from "@/lib/villains";
import { gifOnce, gifStill, villainSlug } from "@/lib/art";
import { CharacterArt } from "./CharacterArt";

const OUT_SOFT = [0.22, 1, 0.36, 1] as const;
const POP = [0.34, 1.56, 0.64, 1] as const;
const CHAIN_DELAY_S = 2; // the card's chain: the reasons write in. the seal lands. then this
let plays = 0;

export function VillainCaught({ villain, calm, country = "AU" }: { villain: Villain; calm: boolean; country?: CastCountry }) {
  const [play] = useState(() => ++plays);
  const [skipped, setSkipped] = useState(false);
  const still = calm || skipped; // no travel: everything is where it ends up
  const [stamp, setStamp] = useState(calm);
  useEffect(() => {
    if (calm) return;
    const t = setTimeout(() => setStamp(true), (CHAIN_DELAY_S + 0.6) * 1000);
    return () => clearTimeout(t);
  }, [calm]);

  // A different excuse and comeback each time. from that country's own cast.
  const santa = castFor(country).santa;
  const excuses = villain.excuses?.length ? villain.excuses : [villain.excuse];
  const excuse = excuses[play % excuses.length];
  const comeback = santa.comebacks[play % santa.comebacks.length];
  const at = (s: number) => (still ? 0 : CHAIN_DELAY_S + s);
  const pop = (s: number) => (still ? { initial: false as const } : { initial: { scale: 0.6, opacity: 0 }, animate: { scale: [0.6, 1.06, 1], opacity: 1 }, transition: { delay: at(s), duration: 0.3, ease: POP } });

  return (
    <motion.div
      data-villain
      role="group"
      aria-label={`${villain.name} is caught. ${villain.name} says: ${excuse} ${santa.name} says: ${comeback}`}
      onClick={() => {
        setSkipped(true);
        setStamp(true);
      }}
      className="relative flex w-full flex-col gap-2 rounded-2xl border-2 border-ink bg-gold p-2.5 text-ink shadow-[3px_3px_0_var(--ink)]"
      initial={calm ? { opacity: 0 } : false}
      animate={calm ? { opacity: 1 } : undefined}
      transition={{ duration: 0.2 }}
    >
      <p className="pr-12 text-sm font-bold">
        <span className="mr-1.5 rounded bg-naughty px-1.5 py-0.5 text-[10px] tracking-wider text-white uppercase">Caught</span>
        {villain.trick}
      </p>

      {/* Bad: the villain slides in from the right. hops with fright as the stamp lands. and makes its excuse. */}
      <div className="flex items-end gap-2">
        <motion.div
          key={skipped ? "v-end" : "v"}
          className="shrink-0"
          initial={still ? false : { x: "120%", rotate: 12 }}
          animate={still ? { x: 0, rotate: -2 } : { x: 0, rotate: [12, -4, -2, -9, 6, -2], y: [0, 0, 0, -10, 0, 0] }}
          transition={
            still
              ? { duration: 0 }
              : {
                  x: { delay: at(0), duration: 0.45, ease: OUT_SOFT },
                  rotate: { delay: at(0), duration: 1.3, times: [0, 0.346, 0.46, 0.83, 0.92, 1], ease: "easeOut" },
                  y: { delay: at(0), duration: 1.3, times: [0, 0.346, 0.785, 0.86, 0.94, 1], ease: "easeOut" },
                }
          }
        >
          <CharacterArt slug={villain.sticker ? villain.sticker.replace(/\.[a-z]+$/, "") : villainSlug(villain.key)} name={villain.name} size={92} className="drop-shadow-[0_3px_4px_rgb(0_0_0/0.35)]" />
        </motion.div>
        <motion.p key={skipped ? "e-end" : "e"} data-excuse className="speech speech-left mb-3 origin-bottom-left text-[13px] leading-snug font-semibold italic" {...pop(1.1)}>
          “{excuse}”
          <span className="mt-0.5 block text-[10px] font-bold tracking-wide not-italic opacity-70">{villain.name}</span>
        </motion.p>
      </div>

      {/* Good: that country's Santa strides in from the left. swings his stamp and answers. */}
      <div className="flex items-end justify-end gap-2">
        <motion.p key={skipped ? "c-end" : "c"} data-comeback className="speech speech-right mb-3 origin-bottom-right text-[13px] leading-snug font-bold" {...pop(1.7)}>
          “{comeback}”
          <span className="mt-0.5 block text-[10px] font-bold tracking-wide opacity-70">{santa.name}</span>
        </motion.p>
        <motion.div
          key={skipped ? "s-end" : "s"}
          className="shrink-0 origin-bottom"
          initial={still ? false : { x: "-160%", opacity: 0 }}
          animate={still ? { x: 0, opacity: 1 } : { x: 0, opacity: 1, rotate: [0, 0, -14, 10, 0] }}
          transition={
            still
              ? { duration: 0 }
              : {
                  x: { delay: at(1.25), duration: 0.35, ease: OUT_SOFT },
                  opacity: { delay: at(1.25), duration: 0.15 },
                  rotate: { delay: at(1.25), duration: 0.6, times: [0, 0.58, 0.75, 0.9, 1], ease: "easeOut" },
                }
          }
        >
          {santa.slug === "santa" ? (
            // Bella's four Santa frames (15 Dec): he looks about and winks once as he answers. Reduce Motion or a skip shows him still.
            <span role="img" aria-label={santa.name} data-santa-wink className={`sprite-santa block drop-shadow-[0_3px_4px_rgb(0_0_0/0.35)] ${still ? "sprite-still" : ""}`} style={{ height: 84, animationDelay: `${at(1.7)}s` }} />
          ) : (
            <CharacterArt slug={santa.slug} name={santa.name} size={76} className="drop-shadow-[0_3px_4px_rgb(0_0_0/0.35)]" />
          )}
        </motion.div>
      </div>

      {stamp && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          aria-hidden
          data-caught-stamp
          src={still ? gifStill("seal-caught-one") : `${gifOnce("seal-caught-one")}?caught=${play}`}
          alt=""
          width={56}
          height={56}
          className="absolute -top-4 -right-3 size-14 -rotate-[14deg] object-contain drop-shadow-[0_3px_4px_rgb(0_0_0/0.35)]"
        />
      )}
    </motion.div>
  );
}
