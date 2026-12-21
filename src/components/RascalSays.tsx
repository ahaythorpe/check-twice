"use client";
// On a scam result, right after what to do: the villain who uses this trick in your country cracks a joke, and one button leads
// to the Elf agents. Its duel with Santa is still further down in the details.
import type { Villain } from "@/lib/villains";
import { villainSlug } from "@/lib/art";
import { CharacterArt } from "./CharacterArt";
import { openAgents } from "./TourGuide";

export function RascalSays({ villain, seed }: { villain: Villain; seed: string }) {
  const lines = villain.excuses?.length ? villain.excuses : [villain.excuse];
  const line = lines[[...seed].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0) % lines.length]; // the same message always gets the same joke
  return (
    <div data-rascal className="rounded-xl bg-[#fff1c9] p-3 ring-2 ring-gold">
      <div className="flex items-end gap-2">
        <span className="tour-hop shrink-0">
          <CharacterArt slug={villainSlug(villain.key)} name={villain.name} size={84} />
        </span>
        <p className="tour-bubble !py-2 text-[16px] leading-snug font-semibold">
          <b className="block text-naughty">{villain.name} got caught</b>
          &ldquo;{line}&rdquo;
        </p>
      </div>
      <button type="button" data-rascal-agents onClick={openAgents} className="green-btn mt-3 w-full">
        🧝 Ask the Elf agents for help
      </button>
    </div>
  );
}
