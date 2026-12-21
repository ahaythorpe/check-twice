"use client";
// Bin Night (Bella's painting. 21 Dec). The Bin Chicken pops up behind the red bin, tosses three hot chips across the street into the
// yellow bin and ducks down until only his beanie and eyes show. A pair of eyes blinks in the bush. It plays once, under 1.5 s, when the
// street can be seen: at once on a wide screen, and on a phone when the open window onto the scene scrolls into view.
// The bins are cut out of the painting itself and laid over him, so he really is behind them. Nothing is in the page until the
// theme is picked. Reduce Motion: he is simply peeking.
import { characterArt } from "@/lib/art";
import { useSceneShow } from "@/lib/scene-show";

type Point = [number, number];
const W = 941;
const H = 1672;
const pc = (n: number, of: number) => `${((n / of) * 100).toFixed(2)}%`;
const RED: Point[] = [[0, 1034], [28, 1019], [130, 1013], [176, 1021], [184, 1032], [262, 1040], [314, 1062], [328, 1078], [323, 1116], [306, 1120], [304, 1160], [318, 1204], [316, 1240], [292, 1262], [272, 1506], [264, 1518], [0, 1518]];
const YELLOW: Point[] = [[634, 1082], [650, 1062], [700, 1040], [778, 1032], [788, 1020], [835, 1014], [925, 1018], [941, 1032], [941, 1518], [690, 1518], [682, 1506], [664, 1262], [640, 1236], [642, 1200], [658, 1164], [656, 1120], [640, 1116]];
const LIGHTS: Point[] = [[8, 1139], [41, 1174], [89, 1193], [295, 1157], [30, 1285], [43, 1317], [86, 1338], [140, 1361], [199, 1357], [251, 1332], [287, 1297], [656, 1158], [688, 1174], [862, 1174], [911, 1157], [667, 1299], [704, 1334], [757, 1357], [813, 1359], [867, 1332], [905, 1297], [383, 1160], [598, 1166]];
const FROM: Point = [330, 940];
const TO: Point = [770, 1030];
const cut = (outline: Point[]) => ({ clipPath: `polygon(${outline.map(([x, y]) => `${pc(x, W)} ${pc(y, H)}`).join(",")})` });

export function BinNightLife() {
  const { on, play } = useSceneShow("bins");
  if (!on) return null;
  return (
    <div data-bin-night data-play={play || undefined} className="bin-stage">
      {LIGHTS.map(([x, y], i) => (
        <i key={i} className={`lit lit-${i % 3}`} style={{ left: pc(x, W), top: pc(y, H), width: pc(i > 20 ? 130 : 84, W) }} />
      ))}
      {/* someone is watching from the bush */}
      <svg className="bin-eyes" viewBox="0 0 44 18" style={{ left: pc(476, W), top: pc(1088, H), width: pc(40, W) }}>
        <ellipse cx="11" cy="9" rx="8" ry="8" fill="#ffe9a8" />
        <ellipse cx="33" cy="9" rx="8" ry="8" fill="#ffe9a8" />
        <circle cx="13" cy="9" r="4" fill="#1b1b1b" />
        <circle cx="31" cy="9" r="4" fill="#1b1b1b" />
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={characterArt("bin-chicken")} alt="" className="bin-bird" style={{ left: pc(84, W), top: pc(812, H), width: pc(270, W) }} />
      <i className="bin-cut" style={cut(RED)} />
      <i className="bin-cut" style={cut(YELLOW)} />
      {[0, 1, 2].map((i) => (
        <span key={i} className={`bin-chip bin-chip-${i}`} style={{ left: pc(FROM[0], W), top: pc(FROM[1], H), width: pc(54, W), ["--dx" as string]: `${((TO[0] - FROM[0]) / 54) * 100}%`, ["--dy" as string]: `${((TO[1] - FROM[1]) / 20) * 100}%` }}>
          <svg viewBox="0 0 54 20">
            <rect x="2" y="3" width="50" height="14" rx="3" fill="#ffc640" stroke="#2a120a" strokeWidth="3.5" />
            <path d="M7 7h36" stroke="#ffe9a8" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </span>
      ))}
    </div>
  );
}
