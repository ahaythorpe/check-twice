"use client";
// The very top of the home page: the page tabs. then one "Where are you?"
// picker (v3.9.0: it was two pickers and a tester found that confusing). The theme is the look and the
// cast. The country is the official sources and the reporting steps. Tapping
// a theme changes the scene. the colours. the villains. the Santa. the Elf's
// tip and the samples in the phone. all at once and with no reload.
import Link from "next/link";
import { characterArt } from "@/lib/art";
import { COUNTRIES, REPORT_PLACE, SOURCES, type Country } from "@/lib/country";
import { castFor } from "@/lib/villains";
import { saveCountry, saveTheme, useCountry, useTheme } from "./CountryPill";

// One chip per theme with its characters. A character with no picture yet shows "Art coming". never an emoji.
const THEMES: { c: Country; label: string; who: { slug: string; name: string }[] }[] = [
  { c: "AU", label: "Australia", who: [{ slug: "bin-chicken", name: "Bin Chicken" }] },
  { c: "US", label: "US", who: [{ slug: "porch-pirate", name: "Porch Pirate" }] },
  { c: "UK", label: "UK", who: [{ slug: "chip-thief-seagull", name: "Chip-Thief Seagull" }, { slug: "father-christmas", name: "Father Christmas" }] },
  { c: "OTHER", label: "Other", who: [{ slug: "world-santa", name: "Santa on the sleigh route" }] },
];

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

// v3.9.0 One Picker (a tester. 16 Dec: "two similar pickers at the top confused me"):
// one question with four chips. A tap sets where you are and the look together.
export function ThemeSwitcher() {
  const theme = useTheme();
  const pick = (c: Country) => {
    saveCountry(c);
    saveTheme(c);
  };
  return (
    <div role="group" aria-labelledby="where-q" data-theme-switcher className="flex w-full flex-col gap-1.5">
      <p id="where-q" className="scene-note mx-auto w-fit text-center text-[14px] font-extrabold">
        Where are you?
      </p>
      <div className="grid w-full grid-cols-4 gap-1.5">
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
    </div>
  );
}

// The page tabs. v3.10.0 Candy Cane Tabs (Bella. 16 Dec: "a big tab bar in candy
// cane stripes and bubble writing. something different and fun"). One bar on
// every page. The page you are on is the gold bubble.
const TABS = [
  { href: "/", label: "Home" },
  { href: "/learned", label: "What we learned" },
  { href: "/progress", label: "Progress" },
  { href: "/wall", label: "Naughty List" },
  { href: "/trust", label: "Trust" },
] as const;

export function TopTabs({ current = "/" }: { current?: string }) {
  return (
    <nav aria-label="Pages" data-top-tabs className="candy-bar w-full">
      <div className="candy-tabs">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} aria-current={t.href === current ? "page" : undefined} className="candy-tab">
            <span>{t.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

const PLACE: Record<Country, string> = { AU: "Australia", UK: "UK", US: "US", OTHER: "Other" };
// What changes with the country. in one line. Counted from the source files. never typed in.
function whatYouGet(c: Country): string {
  if (c === "OTHER") return "No single country's agency. The Elf points you to your own fraud line and your bank.";
  const n = SOURCES[c].length;
  const place = REPORT_PLACE[c];
  return `${n} official ${n === 1 ? "source" : "sources"} cited. Report to ${place.name.replace(/^the /, "")} at ${place.site}.${place.forward ? ` Forward scam texts to ${place.forward.replace(/ \(.*\)$/, "")}.` : ""}`;
}

// The reporting steps follow the chip you tapped. This drop down is only for
// someone who wants one country's look with another country's reporting steps.
export function CountryQuestion() {
  const country = useCountry();
  return (
    <details data-country-question className="top-drop w-full">
      <summary>
        <span data-country-info>{country ? whatYouGet(country) : "Official sources and reporting steps for your country."}</span>
        <span className="top-drop-more">Change</span>
      </summary>
      <div role="group" aria-labelledby="country-q" className="mt-2 flex w-full flex-col gap-1.5">
        <p id="country-q" className="text-center text-[13px] font-extrabold">
          Reporting steps for a different country
        </p>
        <div className="grid grid-cols-4 gap-1.5">
          {(["AU", "UK", "US", "OTHER"] as const).filter((c) => COUNTRIES.includes(c)).map((c) => (
            <button key={c} type="button" data-country={c} className="pick" aria-pressed={country === c} onClick={() => saveCountry(c)}>
              {PLACE[c]}
            </button>
          ))}
        </div>
      </div>
    </details>
  );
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
    <p data-theme-tip className="max-w-md text-center text-[14px] font-semibold text-muted">
      {TIPS[theme]} {santa} agrees.
    </p>
  );
}
