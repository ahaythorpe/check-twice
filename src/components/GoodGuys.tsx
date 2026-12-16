// Meet the good guys (Bella. 17 Dec): every country's Santa and Elf. kept well
// away from the Naughty List.
import cast from "../../data/cast.json";
import { characterArt } from "@/lib/art";

const PLACES = [
  ["AU", "🇦🇺", "Australia"],
  ["US", "🇺🇸", "United States"],
  ["UK", "🇬🇧", "United Kingdom"],
  ["OTHER", "🌏", "Rest of the world"],
] as const;

export function GoodGuys() {
  return (
    <details data-good-guys className="card">
      <summary className="btn btn-check w-full cursor-pointer justify-center text-center text-[16px]">Meet the good guys</summary>
      <div className="mt-3 flex flex-col gap-3">
        {PLACES.map(([code, flag, place]) => (
          <section key={code} aria-label={place}>
            <h3 className="flex items-center gap-2 text-[17px] font-bold text-ink">
              <span aria-hidden className="text-2xl">{flag}</span> {place}
            </h3>
            <ul className="mt-1 flex justify-center gap-4">
              {cast.characters
                .filter((c) => c.country === code && (c.role === "santa" || c.role === "elf") && characterArt(c.slug))
                .map((c) => (
                  <li key={c.slug} className="flex w-28 flex-col items-center text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={characterArt(c.slug)} alt="" width={96} height={96} loading="lazy" className="size-24 object-contain" />
                    <span className="text-[13px] leading-tight font-bold text-ink">{c.name}</span>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </details>
  );
}
