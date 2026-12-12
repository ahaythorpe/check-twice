"use client";
// The stamp moment: the seal drops in, squashes on impact and leaves a ring (~400ms).
// People who prefer reduced motion get a simple fade instead.
import { motion, useReducedMotion } from "motion/react";
import type { Verdict } from "@/lib/brain";
import { SEAL, SealImage } from "./Seal";

export function SealStamp({ verdict, size = 96 }: { verdict: Verdict; size?: number }) {
  const reduce = useReducedMotion();
  if (reduce) {
    // Reduced motion: a plain fade, no drop, squash or ring.
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        <SealImage verdict={verdict} size={size} />
      </motion.div>
    );
  }
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <motion.span
        aria-hidden
        className="absolute inset-0 rounded-full border-4"
        style={{ borderColor: SEAL[verdict].ring }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1.45, opacity: [0, 0.6, 0] }}
        transition={{ delay: 0.22, duration: 0.45, ease: "easeOut" }}
      />
      <motion.div
        initial={{ y: -40, scale: 1.6, opacity: 0, rotate: -12 }}
        animate={{ y: 0, scale: [1.6, 0.92, 1.04, 1], scaleY: [1.6, 0.82, 1.04, 1], opacity: 1, rotate: -6 }}
        transition={{ duration: 0.4, times: [0, 0.55, 0.8, 1], ease: "easeOut" }}
      >
        <SealImage verdict={verdict} size={size} />
      </motion.div>
    </div>
  );
}
