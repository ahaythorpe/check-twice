"use client";
// Motion moment 4 (docs/design/motion-notes.html): the wax seal drops and
// stamps. 0.72 s in all. Bella's GIF does the drop itself: a blank first frame
// for 120 ms, then the seal shrinks onto the page and lands at 420 ms. Code
// adds a short 40 px fall in step with it (120 to 300 ms, drop easing), the
// squash on impact (300 to 400 ms), a 3 px thud on the card (`onImpact` at
// 300 ms) and a dust puff that drifts and fades (300 to 720 ms).
// The play-once copy is used so the seal never stamps twice.
// Reduced motion: the last frame as a still with one 150 ms fade.
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import type { Verdict } from "@/lib/brain";
import { sealOnce, sealStill } from "@/lib/art";

const DROP_S = 0.3; // impact: when the code fall ends and the squash starts
const TOTAL_S = 0.72;
const DROP_EASE = [0.55, 0, 1, 0.45] as const;
const LABEL: Record<Verdict, string> = { NAUGHTY: "Seal: NAUGHTY, reject", NICE: "Seal: NICE, approve", NOT_SURE: "Seal: NOT SURE" };
const DUST = [0, 1, 2, 3, 4, 5, 6, 7]; // 6 to 8 specks
let stamps = 0; // each stamp gets its own address so the GIF plays from its first frame

export function SealStamp({ verdict, size = 96, delay = 0, onImpact }: { verdict: Verdict; size?: number; delay?: number; onImpact?: () => void }) {
  const reduce = useReducedMotion();
  const [play] = useState(() => ++stamps);
  const [started, setStarted] = useState(delay === 0);

  useEffect(() => {
    if (reduce) return;
    const begin = delay ? setTimeout(() => setStarted(true), delay * 1000) : undefined;
    const hit = onImpact ? setTimeout(onImpact, (delay + DROP_S) * 1000) : undefined;
    return () => {
      clearTimeout(begin);
      clearTimeout(hit);
    };
    // Runs once per stamp: the parent remounts this component for each new verdict.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (reduce) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="shrink-0" style={{ width: size, height: size }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sealStill(verdict)} alt={LABEL[verdict]} width={size} height={size} className="size-full object-contain drop-shadow-[0_6px_10px_rgb(0_0_0/0.3)]" />
      </motion.div>
    );
  }
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      {/* Dust puff: specks drift 24 to 40 px out from the seal's foot and fade. */}
      {DUST.map((k) => {
        const angle = Math.PI + (Math.PI / (DUST.length - 1)) * k; // a low fan, left to right
        const reach = 24 + ((k * 7) % 17); // 24 to 40 px
        return (
          <motion.span
            key={k}
            aria-hidden
            data-seal-spark
            className="pointer-events-none absolute bottom-[12%] left-1/2 size-1.5 rounded-full bg-[#d8c9a6]"
            initial={{ x: 0, y: 0, opacity: 0 }}
            animate={{ x: Math.cos(angle) * reach, y: Math.sin(angle) * reach * 0.45, opacity: [0, 0.9, 0] }}
            transition={{ delay: delay + DROP_S, duration: TOTAL_S - DROP_S, ease: "easeOut" }}
          />
        );
      })}
      {/* The 40 px fall, then squash: scaleX 1.18 and scaleY 0.82, back through 0.96 to 1. */}
      <motion.div
        style={{ originY: 1 }}
        initial={{ y: -40 }}
        animate={{ y: 0, scaleX: [1, 1, 1.18, 0.96, 1], scaleY: [1, 1, 0.82, 1.04, 1] }}
        transition={{
          y: { delay: delay + 0.12, duration: 0.18, ease: DROP_EASE },
          scaleX: { delay, duration: 0.4, times: [0, 0.75, 0.875, 0.95, 1] },
          scaleY: { delay, duration: 0.4, times: [0, 0.75, 0.875, 0.95, 1] },
        }}
      >
        {started && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`${sealOnce(verdict)}?stamp=${play}`} alt={LABEL[verdict]} width={size} height={size} className="object-contain drop-shadow-[0_6px_10px_rgb(0_0_0/0.3)]" style={{ width: size, height: size }} />
        )}
      </motion.div>
    </div>
  );
}
