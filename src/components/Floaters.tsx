// v3.6.3 Floaters: a few of each theme's characters drift slowly around the
// scene behind the page. like the ghosts in Ghost Fees. CSS shows the set for
// the current theme and stops them for people who prefer reduced motion. Only
// pictures that exist are used. never an emoji.
// v3.7.0 Elf Alive: three layers each. The outer one drifts across. the middle
// one scatters away when a verdict lands (FloaterScatter) and springs back.
// the picture breathes in and out like a ghost. Never blocks a tap.
import type { CSSProperties } from "react";
import { characterArt } from "@/lib/art";
import { FloaterScatter } from "./FloaterScatter";

const SETS: Record<"au" | "us" | "uk" | "world", string[]> = {
  au: ["bin-chicken", "dodgy-galah", "cane-toad", "detective-elf-au"],
  us: ["porch-pirate", "card-shark", "parcel-gremlin", "sheriff-elf"],
  uk: ["chip-thief-seagull", "thieving-magpie", "dodgy-pigeon", "postie-elf"],
  world: ["krampus", "captain-phish", "jackpot-jester", "globe-elf"],
};

// Which way each one flees when a verdict lands: out to the nearest edge.
const FLEE = [
  { "--sx": "-38vw", "--sy": "-16vh", "--sr": "-40deg" },
  { "--sx": "40vw", "--sy": "-10vh", "--sr": "35deg" },
  { "--sx": "-30vw", "--sy": "18vh", "--sr": "-25deg" },
  { "--sx": "34vw", "--sy": "-22vh", "--sr": "45deg" },
] as unknown as CSSProperties[];

export function Floaters() {
  return (
    <div aria-hidden className="floaters">
      <FloaterScatter />
      {Object.entries(SETS).map(([theme, slugs]) => (
        <div key={theme} className={`floaters-set floaters-${theme}`}>
          {slugs
            .map((slug) => characterArt(slug))
            .filter((src): src is string => Boolean(src))
            .map((src, i) => (
              <span key={src} className={`floater floater-${i + 1}`}>
                <span className="floater-scatter" style={FLEE[i % FLEE.length]}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" width={56} height={56} loading="lazy" decoding="async" className="floater-img" />
                </span>
              </span>
            ))}
        </div>
      ))}
    </div>
  );
}
