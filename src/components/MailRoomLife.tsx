"use client";
// Santa's Mail Room (Bella's painting. 21 Dec). The Nerd Elf pops up behind the mail sack and tosses three letters. The Postie Elf
// pops up behind the post box and hops as they land. The Detective Elf stamps on the desk. It plays once, under 1.5 s, when the room
// can be seen: at once on a wide screen, and on a phone when the open window onto the scene scrolls into view.
// The post box and the sack are cut out of the painting itself and laid over the elves, so the elves really stand behind them.
// Nothing here is in the page until this theme is picked. Reduce Motion: the elves are simply there.
import { useEffect, useState } from "react";
import { characterArt, gifOnce, gifStill } from "@/lib/art";
import { useScene } from "./CountryPill";

type Point = [number, number];
interface Room {
  name: "tall" | "wide";
  w: number;
  h: number;
  box: Point[]; // the outline of the post box in the painting's own units
  sack: Point[];
  postie: [x: number, y: number, size: number];
  nerd: [x: number, y: number, size: number];
  stamper: [x: number, y: number, size: number];
  from: Point; // the top of the sack
  slot: Point; // the post box slot
  glass: [x: number, y: number, r: number]; // the round window
  lights: Point[];
}

const ROOMS: Room[] = [
  {
    name: "tall", w: 941, h: 1672,
    box: [[148, 1130], [172, 1146], [182, 1166], [218, 1180], [250, 1208], [262, 1238], [282, 1248], [283, 1275], [262, 1287], [260, 1502], [12, 1502], [36, 1287], [13, 1275], [12, 1248], [35, 1236], [50, 1206], [84, 1178], [116, 1166], [124, 1146]],
    sack: [[638, 1216], [716, 1199], [738, 1224], [777, 1240], [776, 1258], [796, 1276], [790, 1300], [768, 1326], [790, 1390], [808, 1470], [782, 1506], [600, 1506], [560, 1472], [548, 1440], [592, 1370], [588, 1326], [564, 1296], [566, 1276], [584, 1262], [580, 1250], [636, 1236]],
    postie: [22, 996, 260], nerd: [566, 1062, 250], stamper: [452, 1290, 120], from: [690, 1200], slot: [165, 1344], glass: [470, 168, 113],
    lights: [[107, 52], [180, 88], [268, 97], [348, 61], [398, 17], [549, 27], [598, 68], [675, 99], [764, 89], [838, 51], [827, 1150], [799, 1225], [876, 1246], [908, 1348], [825, 1356]],
  },
  {
    name: "wide", w: 1672, h: 941,
    box: [[264, 514], [290, 534], [298, 558], [350, 578], [384, 614], [390, 628], [404, 636], [403, 656], [384, 668], [385, 834], [400, 846], [398, 874], [132, 874], [132, 846], [148, 834], [148, 668], [128, 656], [130, 632], [144, 622], [178, 580], [232, 558], [240, 534]],
    sack: [[1180, 588], [1282, 570], [1290, 594], [1344, 610], [1334, 646], [1352, 664], [1342, 690], [1314, 704], [1348, 770], [1359, 836], [1330, 872], [1080, 872], [1052, 836], [1060, 780], [1114, 706], [1088, 664], [1094, 630], [1128, 610]],
    postie: [146, 394, 236], nerd: [1108, 440, 226], stamper: [716, 636, 106], from: [1220, 570], slot: [283, 722], glass: [839, 82, 116],
    lights: [[249, 45], [322, 82], [409, 92], [489, 77], [553, 59], [610, 40], [992, 3], [1051, 42], [1137, 82], [1215, 100], [1288, 100], [1363, 82], [1427, 42], [1432, 540], [1400, 617], [1480, 640], [1391, 682], [1423, 747], [1512, 747]],
  },
];

const cut = (r: Room, outline: Point[]) => ({ clipPath: `polygon(${outline.map(([x, y]) => `${((x / r.w) * 100).toFixed(2)}% ${((y / r.h) * 100).toFixed(2)}%`).join(",")})` });
const at = (r: Room, [x, y, size]: [number, number, number], ratio = 1) => ({ left: `${(x / r.w) * 100}%`, top: `${(y / r.h) * 100}%`, width: `${(size / r.w) * 100}%`, aspectRatio: String(ratio) });

export function MailRoomLife() {
  const on = useScene() === "mail";
  const [play, setPlay] = useState(false);
  useEffect(() => {
    if (!on) return;
    const start = () => setPlay(true);
    const gap = document.querySelector("[data-globe-room]");
    let timer = 0;
    let watch: IntersectionObserver | undefined;
    if (!gap || window.innerWidth >= 900) timer = window.setTimeout(start, 700);
    else {
      watch = new IntersectionObserver(([e]) => e.isIntersecting && (start(), watch?.disconnect()), { threshold: 0.75 });
      watch.observe(gap);
    }
    return () => {
      window.clearTimeout(timer);
      watch?.disconnect();
      setPlay(false); // picked again later: it plays again
    };
  }, [on]);
  if (!on) return null;
  return (
    <>
      {ROOMS.map((r) => (
        <div key={r.name} data-mail-room={r.name} data-play={play || undefined} className={`mail-stage mail-${r.name}`}>
          <div className="mail-glass" style={{ left: `${((r.glass[0] - r.glass[2]) / r.w) * 100}%`, top: `${((r.glass[1] - r.glass[2]) / r.h) * 100}%`, width: `${((r.glass[2] * 2) / r.w) * 100}%` }}>
            <i className="fall fall-far" />
            <i className="fall fall-mid" />
          </div>
          {r.lights.map(([x, y], i) => (
            <i key={i} className={`lit lit-${i % 3}`} style={{ left: `${(x / r.w) * 100}%`, top: `${(y / r.h) * 100}%`, width: `${(90 / r.w) * 100}%` }} />
          ))}
          {/* eslint-disable @next/next/no-img-element */}
          <img src={characterArt("nerd-elf")} alt="" className="mail-elf mail-nerd" style={at(r, r.nerd)} />
          <img src={characterArt("postie-elf")} alt="" className="mail-elf mail-postie" style={at(r, r.postie)} />
          <i className="mail-cut" style={cut(r, r.box)} />
          <i className="mail-cut" style={cut(r, r.sack)} />
          {play && (
            <picture>
              <source media="(prefers-reduced-motion: reduce)" srcSet={gifStill("elf-stamp")} />
              <img src={gifOnce("elf-stamp")} alt="" className="mail-stamper" style={at(r, r.stamper, 0.5)} />
            </picture>
          )}
          {/* eslint-enable @next/next/no-img-element */}
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={`mail-toss mail-toss-${i}`}
              style={{ left: `${(r.from[0] / r.w) * 100}%`, top: `${(r.from[1] / r.h) * 100}%`, width: `${(64 / r.w) * 100}%`, ["--dx" as string]: `${((r.slot[0] - r.from[0]) / 64) * 100}%`, ["--dy" as string]: `${((r.slot[1] - r.from[1]) / 46) * 100}%` }}
            >
              <svg viewBox="0 0 64 46">
                <rect x="2" y="2" width="60" height="42" rx="4" fill="#f9e3bd" stroke="#2a120a" strokeWidth="3.5" />
                <path d="M3 5l29 20L61 5" fill="none" stroke="#a3312f" strokeWidth="3" />
                <circle cx="32" cy="25" r="6" fill="#c8102e" stroke="#2a120a" strokeWidth="2" />
              </svg>
            </span>
          ))}
        </div>
      ))}
    </>
  );
}
