"use client";
// "Where are you?" asked once, under the scan box (tester note from @elodie,
// 13 Dec). The pick is kept in this browser only and sent with each scan, so
// the sources and reporting steps match your country. No pick = work it out
// from the message, then the browser's language, then Australia.
import { useSyncExternalStore } from "react";
import { browserCountry, COUNTRIES, isCountry, type Country } from "@/lib/country";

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
// Two picks since v3.5.5. The theme is the look and the cast: the scene. the
// colours. the villains. the Santa and the samples. The country is where you
// are: the official sources and the reporting steps. Each follows the other
// until it is picked itself.
export const THEME_KEY = "nn-theme";
const SKIN: Record<Country, string> = { AU: "au", US: "us", UK: "uk", OTHER: "world" };
export function savedTheme(): Country | undefined {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return isCountry(v) ? v : undefined;
  } catch {
    return undefined;
  }
}
// With nothing to go on the theme is World.
const themeNow = (): Country => savedTheme() ?? savedCountry() ?? browserCountry() ?? "OTHER";
function paint() {
  try {
    document.documentElement.dataset.theme = SKIN[themeNow()];
  } catch {}
  listeners.forEach((fn) => fn());
}
export function saveTheme(c: Country) {
  try {
    localStorage.setItem(THEME_KEY, c);
  } catch {}
  paint();
}
export function saveCountry(c: Country | undefined) {
  try {
    if (c) localStorage.setItem(COUNTRY_KEY, c);
    else localStorage.removeItem(COUNTRY_KEY);
  } catch {}
  paint();
}
// v3.11.0 Christmas Themes: the backdrop can be picked by itself. Snow. a snow
// globe. a beach or the night globe. No pick: the backdrop follows the country.
export const SCENE_KEY = "nn-scene";
export const SCENES = ["snow", "globe", "beach", "world", "mail", "bins"] as const;
export type Scene = (typeof SCENES)[number];
const isScene = (v: unknown): v is Scene => (SCENES as readonly unknown[]).includes(v);
export function savedScene(): Scene | undefined {
  try {
    const v = localStorage.getItem(SCENE_KEY);
    return isScene(v) ? v : undefined;
  } catch {
    return undefined;
  }
}
export function saveScene(s: Scene | undefined) {
  try {
    if (s) localStorage.setItem(SCENE_KEY, s);
    else localStorage.removeItem(SCENE_KEY);
    if (s) document.documentElement.dataset.scene = s;
    else delete document.documentElement.dataset.scene;
  } catch {}
  listeners.forEach((fn) => fn());
}
export function useScene(): Scene | undefined {
  return useSyncExternalStore(subscribe, savedScene, () => undefined);
}

// What is sent with a check: the country you said. else the theme you picked. else nothing and the brain works it out.
export const effectiveCountry = (): Country | undefined => savedCountry() ?? savedTheme();

// Where the person is. for the sources and reporting steps: their answer. else
// their theme. else the browser's clock and language. Undefined until the page has loaded.
export function useCountry(): Country | undefined {
  return useSyncExternalStore(subscribe, () => savedCountry() ?? savedTheme() ?? browserCountry(), () => undefined);
}
// The theme on show. for the cast and the samples. Undefined until the page has loaded.
export function useTheme(): Country | undefined {
  return useSyncExternalStore(subscribe, themeNow, () => undefined);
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
