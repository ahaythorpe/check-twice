"use client";
// The stamp moment. The seal drops from above, squashes on impact, shakes and
// leaves an ink ring in the verdict's colour: red for NAUGHTY, green for NICE,
// amber for NOT SURE, with a burst of gold sparkles. `onImpact` fires as it
// lands, so the card can thud. About 0.85 s in all, well under 1.2 s. People who prefer reduced motion get a simple fade.
import { motion, useReducedMotion } from "motion/react";
import { useEffect } from "react";
import type { Verdict } from "@/lib/brain";
import { SealImage } from "./Seal";

const INK: Record<Verdict, string> = {
  NAUGHTY: "#c8102e",
  NICE: "#1e8e5a",
  NOT_SURE: "#e0a100",
};
const DROP_S = 0.28; // time from release to impact
const SPARKS = [0, 1, 2, 3, 4, 5, 6, 7];

export function SealStamp({
  verdict,
  size = 96,
  delay = 0,
  onImpact,
}: {
  verdict: Verdict;
  size?: number;
  delay?: number;
  onImpact?: () => void;
}) {
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || !onImpact) return;
    const t = setTimeout(onImpact, (delay + DROP_S) * 1000);
    return () => clearTimeout(t);
    // Runs once per stamp: the parent remounts this component for each new verdict.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (reduce) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <SealImage verdict={verdict} size={size} />
      </motion.div>
    );
  }
  const ink = INK[verdict];
  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      {/* Ink ring and a soft splash of colour, both starting at impact. */}
      <motion.span
        aria-hidden
        className="absolute inset-1 rounded-full border-[5px]"
        style={{ borderColor: ink }}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1.5, opacity: [0, 0.55, 0] }}
        transition={{ delay: delay + DROP_S, duration: 0.5, ease: "easeOut" }}
      />
      <motion.span
        aria-hidden
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle, ${ink}66, transparent 65%)`,
        }}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1.7, opacity: [0, 0.8, 0] }}
        transition={{ delay: delay + DROP_S, duration: 0.45, ease: "easeOut" }}
      />
      {/* Sparkle burst: eight gold sparkles fly out from the seal as it lands. */}
      {SPARKS.map((k) => {
        const angle = (Math.PI / 4) * k + Math.PI / 8;
        const reach = size * (k % 2 ? 0.78 : 0.95);
        return (
          <motion.span
            key={k}
            aria-hidden
            data-seal-spark
            className="pointer-events-none absolute z-10 text-[#e0a100] drop-shadow-[0_0_2px_rgb(255_255_255/0.95)]"
            style={{ fontSize: size * (k % 2 ? 0.14 : 0.2), lineHeight: 1 }}
            initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
            animate={{ x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, scale: [0, 1.2, 0.6], opacity: [0, 1, 0], rotate: 90 }}
            transition={{ delay: delay + DROP_S, duration: 0.55, ease: "easeOut" }}
          >
            ✦
          </motion.span>
        );
      })}
      {/* Drop, squash on impact, bounce back. */}
      <motion.div
        style={{ originY: 1 }}
        initial={{ y: -90, scale: 1.7, opacity: 0, rotate: -14 }}
        animate={{
          y: [-90, 0, 0, 0],
          scaleX: [1.7, 1.16, 0.97, 1],
          scaleY: [1.7, 0.78, 1.05, 1],
          opacity: [0, 1, 1, 1],
          rotate: [-14, -6, -6, -6],
        }}
        transition={{
          delay,
          duration: 0.6,
          times: [0, DROP_S / 0.6, 0.75, 1],
          ease: "easeOut",
        }}
      >
        {/* Shake after it lands. */}
        <motion.div
          animate={{ x: [0, -5, 5, -3, 2, 0] }}
          transition={{ delay: delay + DROP_S, duration: 0.3, ease: "easeOut" }}
        >
          <SealImage verdict={verdict} size={size} />
        </motion.div>
      </motion.div>
    </div>
  );
}
