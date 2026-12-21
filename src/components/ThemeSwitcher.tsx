"use client";
// The very top of the home page: the page tabs. then one "Where are you?"
// picker (v3.9.0: it was two pickers and a tester found that confusing). The theme is the look and the
// cast. The country is the official sources and the reporting steps. Tapping
// a theme changes the scene. the colours. the villains. the Santa. the Elf's
// tip and the samples in the phone. all at once and with no reload.
import Link from "next/link";
import { useEffect, useRef } from "react";
import { characterArt } from "@/lib/art";
import { REPORT_PLACE, SOURCES, type Country } from "@/lib/country";
import { castFor } from "@/lib/villains";
import { FunSwitch } from "./CalmTop";
import { saveCountry, saveScene, saveTheme, useCountry, useScene, useTheme, type Scene } from "./CountryPill";

// One chip per theme with its characters. A character with no picture yet shows "Art coming". never an emoji.
const THEMES: { c: Country; label: string; who: { slug: string; name: string }[] }[] = [
  { c: "AU", label: "Australia", who: [{ slug: "bin-chicken", name: "Bin Chicken" }] },
  { c: "US", label: "US", who: [{ slug: "porch-pirate", name: "Porch Pirate" }] },
  { c: "UK", label: "UK", who: [{ slug: "chip-thief-seagull", name: "Chip-Thief Seagull" }, { slug: "father-christmas", name: "Father Christmas" }] },
  { c: "OTHER", label: "Other", who: [{ slug: "world-santa", name: "Santa on the sleigh route" }] },
];

const PLACE: Record<Country, string> = { AU: "Australia", UK: "UK", US: "US", OTHER: "Other" };

function Face({ slug, name }: { slug: string; name: string }) {
  const src = characterArt(slug);
  if (!src)
    return (
      <span data-art-coming role="img" aria-label={`${name}. Art coming.`} className="theme-face grid place-items-center rounded-lg bg-[#f4ecd8] text-center text-[8.5px] leading-[1.05] font-extrabold text-[#5a3a12]" style={{ outline: "1.5px dashed #F2C14E", outlineOffset: -3 }}>
        Art
        <br />
        coming
      </span>
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={40} height={40} className="theme-face object-contain" />;
}

// v3.11.0: with the Christmas theme cards above. the country is one line that
// opens. so there is still only one picker to look at (a tester. 16 Dec: "two
// similar pickers at the top confused me") and START stays on the first screen.
// Your country is worked out from your clock. Tap Change to pick another: one
// tap sets the reporting steps. the villains and the colours together.
export function ThemeSwitcher() {
  const theme = useTheme();
  const country = useCountry();
  const pick = (c: Country) => {
    saveCountry(c);
    saveTheme(c);
  };
  return (
    <details data-theme-switcher data-country-question className="top-drop w-full">
      <summary>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/scenes/world-globe-thumb.webp" alt="" width={28} height={28} className="where-globe" />
        <span data-country-info>
          <strong>Where are you? {country ? PLACE[country] : ""}</strong>
        </span>
        <span className="top-drop-more">Change</span>
      </summary>
      {country && <p data-country-gets className="mt-1">{whatYouGet(country)}</p>}
      <div role="group" aria-label="Where are you?" className="mt-2 grid w-full grid-cols-4 gap-1.5">
        {THEMES.map((t) => (
          <button key={t.c} type="button" data-theme-chip={t.c} className="theme-chip" aria-pressed={theme === t.c} onClick={() => pick(t.c)}>
            <span className="flex items-end justify-center -space-x-2">
              {t.who.map((w) => (
                <Face key={w.slug} {...w} />
              ))}
            </span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>
    </details>
  );
}

// v3.11.0 Christmas Themes (Bella. 16 Dec: "choose your Christmas theme": Christmas
// snow. a snow globe. beach Santa and one for global Christmas). Four picture
// cards. Bella drew the first three. the fourth is World Santa over the night
// globe drawn in code. Tap a card to wear it. Tap it again to go back to your country's own.
const WORLD_SANTA = characterArt("world-santa");
const SCENE_CARDS: { s: Scene; label: string }[] = [
  { s: "snow", label: "Snow" },
  { s: "globe", label: "Snow Globe" },
  { s: "beach", label: "Beach Santa" },
  { s: "world", label: "World Santa" },
  { s: "mail", label: "Mail Room" },
  { s: "bins", label: "Bin Night" },
];

export function ChristmasThemes() {
  const scene = useScene();
  return (
    <div role="group" aria-labelledby="xmas-q" data-christmas-themes className="flex w-full flex-col gap-1.5">
      <p id="xmas-q" className="scene-note mx-auto w-fit text-center text-[14px] font-extrabold">
        Choose your Christmas theme
      </p>
      <div className="grid w-full grid-cols-3 gap-1.5 sm:grid-cols-6">
        {SCENE_CARDS.map((c) => (
          <button key={c.s} type="button" data-scene-card={c.s} className={`xmas-card xmas-card-${c.s}`} aria-pressed={scene === c.s} onClick={() => saveScene(scene === c.s ? undefined : c.s)}>
            {/* The night globe has no painting. so its card shows the World Santa himself. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {c.s === "world" && WORLD_SANTA && <img src={WORLD_SANTA} alt="" width={40} height={40} className="xmas-card-face" />}
            <span>{c.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// The page tabs. v3.10.0 Candy Cane Tabs (Bella. 16 Dec: "a big tab bar in candy
// cane stripes and bubble writing. something different and fun"). One bar on
// every page. The page you are on is the gold bubble.
// Six tabs: three and three (Bella. 20 Dec: Demo is a main tab. The games are back on Home, not their own tab).
export const TABS = [
  { href: "/", label: "Home" },
  { href: "/#demo", label: "Demo" },
  { href: "/learned", label: "Feedback" },
  { href: "/progress", label: "Progress" },
  { href: "/wall", label: "Naughty List" },
  { href: "/trust", label: "Trust" },
] as const;

// `slim` is Home (PRD v53 Start First. Shane: "8 buttons at the very top ... daunting"): all six tabs in one low row,
// and the look controls move to just under the three steps.
export function TopTabs({ current = "/", above, slim = false }: { current?: string; above?: React.ReactNode; slim?: boolean }) {
  // On a phone the row slides, so start with the tab you are on in view.
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const tab = row.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (row.current && tab) row.current.scrollLeft = tab.offsetLeft - row.current.clientWidth / 2 + tab.offsetWidth / 2;
  }, []);
  return (
    <>
    <nav aria-label="Pages" data-top-tabs data-slim className="candy-bar w-full">
      <div ref={row} className="candy-tabs">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} aria-current={t.href === current ? "page" : undefined} className="candy-tab">
            <span>{t.label}</span>
          </Link>
        ))}
      </div>
    </nav>
    {!slim && <LookControls above={above} />}
    </>
  );
}

export function LookControls({ above }: { above?: React.ReactNode }) {
  return (
    <>
    {/* Themes and the country sit above Calm view (Bella. 18 Dec). */}
    {above}
    {/* The one Calm view switch on the page (a tester: it repeated five times). */}
    <FunSwitch className="view-switch" />
    </>
  );
}

// What changes with the country. in one line. Counted from the source files. never typed in.
function whatYouGet(c: Country): string {
  if (c === "OTHER") return "No single country's agency. The Elf points you to your own fraud line and your bank.";
  const n = SOURCES[c].length;
  const place = REPORT_PLACE[c];
  return `${n} official ${n === 1 ? "source" : "sources"} cited. Report to ${place.name.replace(/^the /, "")} at ${place.site}.${place.forward ? ` Forward scam texts to ${place.forward.replace(/ \(.*\)$/, "")}.` : ""}`;
}

// The Elf's tip. in the theme's own words. The advice is the same everywhere.
const TIPS: Record<Country, string> = {
  AU: "Elf tip: a real courier never texts you a fee. Not even between the prawns and the pavlova.",
  UK: "Elf tip: put the kettle on before you tap. A real courier never texts you a fee.",
  US: "Elf tip: sip your cocoa before you tap. A real carrier never texts you a fee.",
  OTHER: "Elf tip: in every time zone a real courier never texts you a fee.",
};
export function ThemeTip() {
  const theme = useTheme() ?? "OTHER";
  const santa = castFor(theme).santa.name;
  return (
    <p data-theme-tip className="scene-note max-w-md !rounded-2xl text-center text-[14px] font-semibold text-fg">
      {TIPS[theme]} {santa} agrees.
    </p>
  );
}
