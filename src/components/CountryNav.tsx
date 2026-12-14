"use client";
// "Pick your country" at the very top of the page (Bella's regional themes
// canvas). Four pills. Tapping one changes the whole page's theme. its sources.
// its villains and its reporting steps. With no pick the page works it out
// from your clock and browser and shows that one as selected.
import { saveCountry, useCountry } from "./CountryPill";
import type { Country } from "@/lib/country";

const PICKS: { c: Country; label: string; icon: React.ReactNode }[] = [
  { c: "AU", label: "Australia", icon: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></> },
  { c: "US", label: "USA", icon: <><path d="M12 2v20M4 6l16 12M20 6L4 18" /><path d="M9 3l3 2 3-2M9 21l3-2 3 2" /></> },
  { c: "UK", label: "UK", icon: <><rect x="7" y="7" width="10" height="14" rx="2" /><path d="M6 8a6 5 0 0 1 12 0M10 11h4" /></> },
  { c: "OTHER", label: "World", icon: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" /></> },
];

export function CountryNav() {
  const current = useCountry();
  return (
    <nav aria-label="Pick your country" data-country-nav className="flex w-full max-w-xl flex-col gap-1.5">
      <p className="text-[12px] font-extrabold tracking-[0.08em] text-muted uppercase">Pick your country</p>
      <div className="grid grid-cols-4 gap-1.5">
        {PICKS.map((p) => (
          <button key={p.c} type="button" className="pick" aria-pressed={current === p.c} onClick={() => saveCountry(p.c)}>
            <svg aria-hidden viewBox="0 0 24 24" className="size-4 max-[430px]:hidden" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              {p.icon}
            </svg>
            {p.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
