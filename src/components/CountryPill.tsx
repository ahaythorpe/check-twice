"use client";
// "Where are you?" asked once, under the scan box (tester note from @elodie,
// 13 Dec). The pick is kept in this browser only and sent with each scan, so
// the sources and reporting steps match your country. No pick = work it out
// from the message, then the browser's language, then Australia.
import { useSyncExternalStore } from "react";
import { COUNTRIES, isCountry, localeCountry, type Country } from "@/lib/country";

export const COUNTRY_KEY = "nn-country";
const FLAG: Record<Country, string> = { AU: "🇦🇺", US: "🇺🇸", UK: "🇬🇧", OTHER: "🌍" };
const LABEL: Record<Country, string> = { AU: "AU", US: "US", UK: "UK", OTHER: "Other" };
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
};
export function savedCountry(): Country | undefined {
  try {
    const v = localStorage.getItem(COUNTRY_KEY);
    return isCountry(v) ? v : undefined;
  } catch {
    return undefined;
  }
}
export function saveCountry(c: Country | undefined) {
  try {
    if (c) localStorage.setItem(COUNTRY_KEY, c);
    else localStorage.removeItem(COUNTRY_KEY);
  } catch {}
  // The whole page changes skin with the country.
  try {
    document.documentElement.dataset.theme = c === "US" ? "us" : c === "UK" ? "uk" : c === "OTHER" ? "world" : c === "AU" ? "au" : themeOfLocale();
  } catch {}
  listeners.forEach((fn) => fn());
}
function themeOfLocale(): string {
  const l = (navigator.language || "").toLowerCase();
  return l === "en-us" ? "us" : l === "en-gb" ? "uk" : l === "en-au" || !l.includes("-") ? "au" : "world";
}

// Where the person is, for parts of the page that change with it: their pick,
// else the browser's language. Australia until the page has loaded.
export function useCountry(): Country | undefined {
  return useSyncExternalStore(subscribe, () => savedCountry() ?? localeCountry(navigator.language), () => undefined);
}

export function CountryPill() {
  const picked = useSyncExternalStore(subscribe, savedCountry, () => undefined);
  return (
    <div role="group" aria-label="Where are you?" data-country-pill className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px]">
      <span className="font-semibold text-muted">Where are you?</span>
      {COUNTRIES.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={picked === c}
          onClick={() => saveCountry(picked === c ? undefined : c)}
          className={`rounded-full border-2 px-2.5 py-1 font-bold ${picked === c ? "border-gold bg-gold text-ink shadow-[0_3px_0_rgb(0_0_0/0.18)]" : "border-line bg-white text-ink"}`}
        >
          <span aria-hidden>{FLAG[c]}</span> {LABEL[c]}
        </button>
      ))}
      {/* Said only once you pick. so the row stays short and the START button stays high on a phone. */}
      {picked && <span className="text-muted">Sources and reporting steps for here.</span>}
    </div>
  );
}
