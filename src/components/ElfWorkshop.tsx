"use client";
// The Elf's Workshop: the check you just ran. played by our own Elves. Rooms open one
// at a time (Bella. 17 Dec). Behind a button so the verdict always comes first. Left out in Calm
// view (CSS) and for people who ask for less motion.
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type PointerEvent } from "react";
import type { CheckResult } from "@/lib/brain";
import { characterArt, sealStill, villainSlug } from "@/lib/art";
import { highlight } from "@/lib/highlight";
import { ElfScene3D } from "./ElfScene3D";
import { familyNote } from "@/lib/checklist";
import { heist } from "@/lib/heist";

const SCENE_SAYS = { mail: "Your message is in the post.", desk: "Looking closely at every word.", library: "Checking who says so.", stamp: "Stamped!", family: "Now tell the others." } as const;

// x y: where each station stands on the 400 by 340 floor.
const STOPS = [
  { key: "mail", room: "Mail room", who: "postie-elf", says: "Post for the desk!", x: 54, y: 262 },
  { key: "desk", room: "Detective desk", who: "detective-elf-au", says: "Let me look closely.", x: 56, y: 150 },
  { key: "library", room: "Library", who: "nerd-elf", says: "Here is who says so.", x: 200, y: 82 },
  { key: "stamp", room: "Stamp desk", who: "sheriff-elf", says: "Stand back. Stamping.", x: 344, y: 150 },
  { key: "family", room: "Family fire", who: "santa", says: "Tell the others.", x: 346, y: 262 },
] as const;
const STOP_MS = 7000;

// The floor leans toward your finger. so it reads as a room and not a picture.
function tilt(e: PointerEvent<HTMLDivElement>) {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--ry", `${(((e.clientX - box.left) / box.width - 0.5) * 18).toFixed(1)}deg`);
  e.currentTarget.style.setProperty("--rx", `${((0.5 - (e.clientY - box.top) / box.height) * 14).toFixed(1)}deg`);
}

export function ElfWorkshop({ result, message }: { result: CheckResult; message?: string }) {
  const still = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const speed = 1;
  const [run, setRun] = useState(0); // Again replays the delivery

  // The Elves hand the message on by themselves.
  useEffect(() => {
    if (!open || at >= STOPS.length - 1) return;
    const next = setTimeout(() => setAt(at + 1), STOP_MS);
    return () => clearTimeout(next);
  }, [open, at, run]);

  if (still || !message) return null;
  if (!open)
    return (
      <button type="button" data-workshop className="btn btn-check w-full text-[16px]" onClick={() => (setAt(0), setOpen(true))}>
        ▶ Visit Santa&apos;s Workshop
      </button>
    );

  const stop = STOPS[at];
  const flags = (result.flags ?? []).filter((f) => f.quote || f.source);
  const villain = result.villain ? characterArt(villainSlug(result.villain.key)) : undefined;
  return (
    <section data-workshop aria-label="The Elf's Workshop" className="workshop">
      <ol className="workshop-steps">
        {STOPS.map((s, i) => (
          <li key={s.key}>
            <button type="button" aria-current={i === at ? "step" : undefined} aria-label={s.room} className={i <= at ? "done" : ""} onClick={() => setAt(i)}>
              {i + 1}
            </button>
          </li>
        ))}
      </ol>

      <div className="workshop-3d" onPointerMove={tilt} onPointerDown={tilt}>
      <Workshop key={run} at={at} speed={speed} verdict={result.verdict} villain={villain} quote={flags.find((f) => f.quote)?.quote} source={flags.find((f) => f.source)?.source} />
      </div>

      <motion.div key={`${stop.key}-${run}`} className="room-board" aria-live="polite" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.4 / speed }}>
        <ElfScene3D key={stop.key} scene={stop.key} good={result.verdict === "NICE"} caption={SCENE_SAYS[stop.key]} />
        <p className="room-name">
          {at + 1}. {stop.room} <span>“{stop.says}”</span>
        </p>
          {stop.key === "mail" && (
            <>
              <motion.p className="letter" initial={{ y: -60, rotate: -6 }} animate={{ y: 0, rotate: -1 }} transition={{ type: "spring", stiffness: 90, damping: 11, delay: 0.6 }}>
                {message}
              </motion.p>
              <motion.p className="mail-tag" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 1.4 }}>
                {result.verdict === "NAUGHTY" ? "Marked for the naughty pile" : result.verdict === "NOT_SURE" ? "Held for a second look" : "Delivered to the nice pile"}
              </motion.p>
            </>
          )}
          {stop.key === "desk" && (
            <>
              <p className="letter">
                {highlight(message, result.flags ?? []).map((p, i) =>
                  p.n ? (
                    <motion.mark key={i} initial={{ backgroundSize: "0% 100%" }} animate={{ backgroundSize: "100% 100%" }} transition={{ duration: 0.5, delay: 0.4 + p.n * 0.7 }}>
                      {p.text}
                    </motion.mark>
                  ) : (
                    <span key={i}>{p.text}</span>
                  ),
                )}
              </p>
              <p className="mail-tag">{result.verdict === "NICE" ? "No risky words found" : flags.some((f) => f.quote) ? "Risky words marked" : "Nothing to mark. Still not cleared"}</p>
            </>
          )}
          {stop.key === "library" && (
            <ul className="book-list">
              {(flags.some((f) => f.source) ? flags.filter((f) => f.source).map((f) => ({ text: f.reason, source: f.source })) : [{ text: "No official warning sign matched this message.", source: undefined }]).map((f) => (
                <li key={f.text}>
                  {f.source && <strong>{f.source}</strong>}
                  {f.text}
                </li>
              ))}
            </ul>
          )}
          {stop.key === "stamp" && (
            <p className="letter">
              <strong>{result.verdict.replace("_", " ")}.</strong> {result.next_step}
            </p>
          )}
          {stop.key === "family" && <p className="letter">{result.verdict === "NICE" ? "Nothing to warn anyone about. Still check in the official app." : familyNote(result)}</p>}
          {stop.key === "family" && result.verdict === "NAUGHTY" && (
            <ElfScene3D scene="snatch" loot={heist(result).loot} sneak={heist(result).sneak} colour={heist(result).colour} caption={`${heist(result).who} tried for your ${heist(result).what}. Caught!`} />
          )}
      </motion.div>

      <div className="workshop-controls">
        <button type="button" onClick={() => (setAt(0), setRun((n) => n + 1))}>
          ↻ Again
        </button>
        <button type="button" onClick={() => setOpen(false)}>
          Close
        </button>
      </div>
    </section>
  );
}

// The floor. drawn in code: a globe in the middle and an Elf at each station. The
// message flies from one to the next and the one on duty steps up.
function Workshop({ at, speed, verdict, villain, quote, source }: { at: number; speed: number; verdict: CheckResult["verdict"]; villain?: string; quote?: string; source?: string }) {
  const stop = STOPS[at];
  const glow = verdict === "NAUGHTY" ? "#ff5a5a" : verdict === "NICE" ? "#5dffa0" : "#ffd54a";
  const inGlobe = at >= 3 ? glow : "#9fd8ff";
  return (
    <svg viewBox="0 0 400 340" className="workshop-floor" role="img" aria-label={`Santa's workshop. Stop ${at + 1} of 5: ${stop.room}.`}>
      <defs>
        <linearGradient id="ws-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1b3d" />
          <stop offset="1" stopColor="#3a1f4e" />
        </linearGradient>
        <linearGradient id="ws-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a2716" />
          <stop offset="1" stopColor="#8a5228" />
        </linearGradient>
        <radialGradient id="ws-glass" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#9fd8ff" stopOpacity="0.2" />
          <stop offset="1" stopColor="#1b3a66" stopOpacity="0.75" />
        </radialGradient>
        <radialGradient id="ws-fire">
          <stop offset="0" stopColor="#ffd54a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff7a1a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* wall. windows. moon. garland with lights */}
      <rect width="400" height="340" fill="url(#ws-wall)" />
      {[24, 108, 248, 332].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 92 v-44 a22 22 0 0 1 44 0 v44 z`} fill="#132a57" stroke="#6b3f22" strokeWidth="4" />
          {i === 1 && <circle cx={x + 28} cy="48" r="10" fill="#ffeeb0" />}
          {[0, 1, 2, 3, 4].map((k) => (
            <circle key={k} className="ws-flake" style={{ animationDelay: `${-(k * 0.7 + i)}s` }} cx={x + 6 + k * 8} cy={34 + ((k * 13) % 40)} r="1.3" fill="#fff" />
          ))}
        </g>
      ))}
      <path d="M0 8 Q50 34 100 12 T200 12 T300 12 T400 8" fill="none" stroke="#1f6b41" strokeWidth="8" strokeLinecap="round" />
      {[18, 46, 80, 130, 162, 200, 232, 270, 318, 352, 384].map((x, i) => (
        <circle key={x} className="ws-bulb" style={{ animationDelay: `${(i % 4) * 0.35}s` }} cx={x} cy={16 + (i % 3) * 5} r="4" fill={["#ff5a5a", "#ffd54a", "#5dffa0", "#7ab8ff"][i % 4]} />
      ))}

      {/* floor in perspective with rings under the globe */}
      <path d="M0 108 H400 V340 H0z" fill="url(#ws-floor)" />
      {[-200, -100, 0, 100, 200, 300, 400, 500, 600].map((x) => (
        <line key={x} x1={200 + (x - 200) * 0.35} y1="108" x2={x} y2="340" stroke="#2b1608" strokeOpacity="0.45" />
      ))}
      {[70, 120, 172].map((r) => (
        <ellipse key={r} cx="200" cy="232" rx={r} ry={r * 0.45} fill="none" stroke="#f2c14e" strokeOpacity="0.22" strokeWidth="2" />
      ))}

      {/* the trail of dashes from station to station */}
      {STOPS.slice(1).map((s, i) => (
        <line key={s.key} className={i < at ? "ws-trail on" : "ws-trail"} x1={STOPS[i].x} y1={STOPS[i].y + 26} x2={s.x} y2={s.y + 26} />
      ))}

      {/* the five stations. each with its Elf */}
      {STOPS.map((s, i) => {
        const on = i === at;
        const art = characterArt(s.who);
        return (
          <g key={s.key} opacity={on || i < at ? 1 : 0.55}>
            <ellipse cx={s.x} cy={s.y + 30} rx="46" ry="15" fill="#1c0d05" opacity="0.5" />
            <ellipse className={on ? "ws-ring" : undefined} cx={s.x} cy={s.y + 26} rx="42" ry="14" fill="#5b2f16" stroke={on || i < at ? "#f2c14e" : "#a06a40"} strokeWidth="3" />
            <Prop kind={s.key} x={s.x} y={s.y} />
            {art && (
              <motion.g initial={false} animate={on ? { y: [0, -14, 0, -7, 0], scale: 1.18 } : { y: 0, scale: 0.9 }} transition={{ duration: 0.9 / speed }} style={{ transformOrigin: `${s.x}px ${s.y + 28}px` }}>
                <image href={art} x={s.x - 29} y={s.y - 32} width="58" height="58" />
              </motion.g>
            )}
            <text x={s.x} y={s.y + 53} textAnchor="middle" className={on ? "ws-label on" : "ws-label"}>
              {s.room}
            </text>
          </g>
        );
      })}

      {/* the great snow globe */}
      <ellipse cx="200" cy="272" rx="72" ry="17" fill="#1c0d05" opacity="0.55" />
      <path d="M146 244 h108 l14 28 h-136z" fill="#7a1f2b" stroke="#f2c14e" strokeWidth="3" />
      <circle className="ws-halo" cx="200" cy="198" r="70" fill={inGlobe} opacity="0.18" />
      <circle cx="200" cy="198" r="60" fill="url(#ws-glass)" stroke="#e8f6ff" strokeOpacity="0.8" strokeWidth="2" />
      {Array.from({ length: 16 }, (_, k) => (
        <circle key={k} className="ws-flake" style={{ animationDelay: `${-k * 0.45}s`, animationDuration: `${3 + (k % 3)}s` }} cx={156 + ((k * 37) % 90)} cy={158 + ((k * 23) % 62)} r={1 + (k % 3) * 0.6} fill="#fff" />
      ))}
      <motion.g key={stop.key} initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.5 / speed }} style={{ transformOrigin: "200px 198px" }}>
        {stop.key === "mail" && <Envelope x={200} y={198} size={2.2} />}
        {stop.key === "desk" && (
          <>
            <circle cx="194" cy="190" r="27" fill="#fffaf0" stroke="#2b1608" strokeWidth="6" />
            <line x1="213" y1="210" x2="230" y2="228" stroke="#2b1608" strokeWidth="9" strokeLinecap="round" />
            <text x="194" y="194" textAnchor="middle" className="ws-globe-word">
              {(quote ?? "hmm").slice(0, 9)}
            </text>
          </>
        )}
        {stop.key === "library" && (
          <>
            <path d="M200 178 q-22 -12 -42 -2 v42 q20 -10 42 2 q22 -12 42 -2 v-42 q-20 -10 -42 2z" fill="#fffaf0" stroke="#a3312f" strokeWidth="3" />
            <line x1="200" y1="178" x2="200" y2="220" stroke="#a3312f" strokeWidth="2" />
            <text x="200" y="238" textAnchor="middle" className="ws-globe-source">
              {source ?? "No match"}
            </text>
          </>
        )}
        {stop.key === "stamp" && (
          <>
            <image href={sealStill(verdict)} x="158" y="156" width="84" height="84" />
            {villain && <image className="ws-villain" href={villain} x="222" y="212" width="42" height="42" />}
          </>
        )}
        {stop.key === "family" && (
          <>
            <path d="M200 226 c-52 -30 -36 -66 -14 -60 c8 2 12 9 14 13 c2 -4 6 -11 14 -13 c22 -6 38 30 -14 60z" fill="#e5394b" stroke="#fff" strokeWidth="3" />
            <text x="200" y="198" textAnchor="middle" className="ws-globe-heart">
              family
            </text>
          </>
        )}
      </motion.g>
      <ellipse cx="200" cy="198" rx="78" ry="22" fill="none" stroke="#f2c14e" strokeWidth="1.5" strokeDasharray="4 9" className="ws-orbit" />

      {/* your message. flying to whoever is on duty */}
      <motion.g initial={{ x: -40, y: 300 }} animate={{ x: stop.x + (stop.x > 200 ? -38 : 38), y: stop.y - 22 }} transition={{ type: "spring", stiffness: 55, damping: 11, duration: 1 / speed }}>
        <g className="ws-hover">
          <Envelope x={0} y={0} size={1} />
        </g>
      </motion.g>
    </svg>
  );
}

function Envelope({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <rect x="-15" y="-10" width="30" height="20" rx="2" fill="#fffaf0" stroke="#7a4d06" strokeWidth="1.5" />
      <path d="M-15 -10 L0 3 L15 -10" fill="none" stroke="#7a4d06" strokeWidth="1.5" />
      <circle cx="0" cy="3" r="4" fill="#c8102e" />
    </g>
  );
}

// What stands beside each Elf.
function Prop({ kind, x, y }: { kind: (typeof STOPS)[number]["key"]; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {kind === "mail" && (
        <>
          <rect x="20" y="-18" width="22" height="40" rx="10" fill="#c8102e" stroke="#7a0c1e" strokeWidth="2" />
          <rect x="24" y="-6" width="14" height="4" fill="#2b1608" />
        </>
      )}
      {kind === "desk" && (
        <>
          <rect x="16" y="4" width="32" height="8" fill="#c98a4b" />
          <path d="M36 4 v-20 l-10 -6" fill="none" stroke="#e8e0d0" strokeWidth="3" />
          <path d="M16 -24 l14 -6 4 12 z" fill="#2f8f5b" />
          <circle className="ws-bulb" cx="27" cy="-17" r="5" fill="#ffe99a" />
        </>
      )}
      {kind === "library" && (
        <g transform="translate(26 -30)">
          <rect width="34" height="50" fill="#5a3a22" stroke="#2b1608" strokeWidth="2" />
          {[4, 20, 36].map((row) => [0, 1, 2, 3].map((k) => <rect key={`${row}-${k}`} x={4 + k * 7} y={row} width="5" height="12" fill={["#a3312f", "#2f6b4f", "#d9a441", "#3b4f8a"][(k + row) % 4]} />))}
        </g>
      )}
      {kind === "stamp" && (
        <>
          <rect x="-48" y="6" width="30" height="8" fill="#c98a4b" />
          <path d="M-38 6 v-12 a6 6 0 1 1 10 0 v12z" fill="#7a1f2b" />
        </>
      )}
      {kind === "family" && (
        <g transform="translate(-54 -22)">
          <rect width="34" height="44" fill="#7a3b24" stroke="#2b1608" strokeWidth="2" />
          <path d="M6 44 v-18 a11 11 0 0 1 22 0 v18z" fill="#1c0d05" />
          <circle className="ws-flame" cx="17" cy="34" r="15" fill="url(#ws-fire)" />
        </g>
      )}
    </g>
  );
}
