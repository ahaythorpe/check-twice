"use client";
// v3.7.0 Elf Alive: the catch. timed like a hand animated short. The villain
// hops and dodges. looks up as the net comes. the net flies in an arc from the
// Elf's side. spins open and lands with a squash. the villain struggles. then
// the CAUGHT stamp slams down with a flash. a screen shake and confetti. The
// timings live in lib/anim (CATCH) so the 3D Elf's throw and stamp line up.
// CSS only once it starts: transform and opacity. so it stays smooth on a phone.
// Reduced motion: no .catch-play. so it shows the still end frame. no confetti.
import type { CSSProperties } from "react";
import { CATCH } from "@/lib/anim";

const COLORS = ["#b3202a", "#e9b949", "#1f6b3a", "#f5e8cf", "#c8102e", "#f3e2b3"];
// Fixed pieces (no random) so the server and the phone draw the same thing.
const PIECES = Array.from({ length: 14 }, (_, i) => {
  const a = -Math.PI / 2 + (i / 13 - 0.5) * Math.PI * 1.5;
  const d = 58 + ((i * 37) % 5) * 9;
  return { x: Math.round(Math.cos(a) * d), y: Math.round(Math.sin(a) * d), r: ((i * 83) % 360) - 180, c: COLORS[i % COLORS.length], w: i % 3 === 0 ? 4 : 7 };
});

const ms = (n: number) => `${n}ms`;
const TIMING = {
  "--t-release": ms(CATCH.release),
  "--t-fly": ms(CATCH.netLand - CATCH.release),
  "--t-land": ms(CATCH.netLand),
  "--t-stamp": ms(CATCH.stamp),
  "--t-shake": ms(CATCH.shake),
} as CSSProperties;

export function CatchScene({ src, name, calm }: { src: string; name: string; calm: boolean }) {
  return (
    <div data-catch-scene className={`catch-shake ${calm ? "" : "catch-play"}`} style={TIMING}>
      <div className="catch-stage relative size-40 overflow-hidden rounded-xl bg-[#13233d]">
        <span aria-hidden className="catch-glow" />
        <div className="catch-villain-wrap absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={name} width={160} height={160} className="catch-villain size-full object-contain p-3" />
        </div>
        <div aria-hidden className="catch-net-x absolute inset-0">
          <div className="catch-net-y absolute inset-0">
            <svg viewBox="0 0 100 100" className="catch-net absolute inset-0 size-full">
              <defs>
                <pattern id="elf-net" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <path d="M0 0H9M0 0V9" stroke="#f3e2b3" strokeWidth="1.3" fill="none" />
                </pattern>
              </defs>
              <path d="M6 4 Q50 -6 94 4 L90 92 Q50 104 10 92 Z" fill="url(#elf-net)" stroke="#f3e2b3" strokeWidth="2.5" />
              {[10, 30, 50, 70, 90].map((x) => (
                <circle key={x} cx={x} cy={x === 50 ? 99 : 94} r="3" fill="#d9a441" />
              ))}
            </svg>
          </div>
        </div>
        <span aria-hidden className="catch-flash" />
        <span className="catch-stamp display absolute right-1.5 bottom-1.5 rotate-[-12deg] rounded border-2 border-[#ffd6d6] bg-[#b3202a] px-2 text-[15px] font-bold text-white">
          CAUGHT
        </span>
        {!calm && (
          <div aria-hidden className="catch-confetti">
            {PIECES.map((p, i) => (
              <span key={i} style={{ "--x": `${p.x}px`, "--y": `${p.y}px`, "--r": `${p.r}deg`, background: p.c, width: p.w, animationDelay: ms(CATCH.confetti + (i % 4) * 18) } as CSSProperties} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
