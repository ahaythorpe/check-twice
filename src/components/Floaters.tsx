// v3.6.3 Floaters: a few of each theme's characters drift slowly around the
// scene behind the page. like the ghosts in Ghost Fees. CSS only (see
// .floaters in globals.css): no JavaScript. never blocks a tap. CSS shows the
// set for the current theme and stops them for people who prefer reduced
// motion. Only pictures that exist are used. never an emoji.
import { characterArt } from "@/lib/art";

const SETS: Record<"au" | "us" | "uk" | "world", string[]> = {
  au: ["bin-chicken", "dodgy-galah", "cane-toad", "detective-elf-au"],
  us: ["porch-pirate", "card-shark", "parcel-gremlin", "sheriff-elf"],
  uk: ["chip-thief-seagull", "thieving-magpie", "dodgy-pigeon", "postie-elf"],
  world: ["krampus", "captain-phish", "jackpot-jester", "globe-elf"],
};

export function Floaters() {
  return (
    <div aria-hidden className="floaters">
      {Object.entries(SETS).map(([theme, slugs]) => (
        <div key={theme} className={`floaters-set floaters-${theme}`}>
          {slugs
            .map((slug) => characterArt(slug))
            .filter((src): src is string => Boolean(src))
            .map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" width={56} height={56} loading="lazy" decoding="async" className={`floater floater-${i + 1}`} />
            ))}
        </div>
      ))}
    </div>
  );
}
