// Chat words on the web with Bella's art in place of character emoji. In
// iMessage the Elf, Santa and the verdict dots are emoji because a text can
// only carry text. On the page each one is a picture: the Elf's face, Santa
// (once his art exists) and the verdict's own wax seal. Flags and small icons stay.
import { Fragment } from "react";
import { characterArt, gifStill } from "@/lib/art";

const ART: Record<string, { src?: string; alt: string }> = {
  "🧝": { src: "/art/web/elf-detective.webp", alt: "Elf" },
  "🎅": { src: characterArt("santa") ?? characterArt("aussie-santa"), alt: "Santa" },
  "🔴": { src: gifStill("seal-naughty"), alt: "NAUGHTY seal" },
  "🟢": { src: gifStill("seal-nice"), alt: "NICE seal" },
  "🟡": { src: gifStill("seal-not-sure"), alt: "NOT SURE seal" },
};
const SPLIT = /(🧝|🎅|🔴|🟢|🟡)\s?/u;

// The heading that opens a message in the chat is bold, so each one is clear at a glance.
const HEADING = /^(👉 Do this now:|🔎 Warning signs:)([\s\S]*)$/u;

// The same words with the character emoji taken out, for screen reader captions.
export const plainChat = (text: string) => text.replace(/(🧝|🎅|🔴|🟢|🟡)\s?/gu, "");

export function ChatText({ text }: { text: string }) {
  return (
    <>
      {text.split(SPLIT).map((part, i) => {
        const art = i % 2 ? ART[part] : undefined;
        if (i % 2 === 0) {
          const [, head = "", rest = part] = part.match(HEADING) ?? [];
          return <Fragment key={i}>{head && <b className="text-[1.08em]">{head}</b>}{rest}</Fragment>;
        }
        if (!art?.src) return null; // no art yet: no emoji either
        // eslint-disable-next-line @next/next/no-img-element
        return <img key={i} src={art.src} alt={art.alt} width={18} height={18} className={`mr-1 inline-block size-[1.15em] align-[-0.2em] ${part === "🧝" ? "rounded-full bg-nice-ink object-cover object-top" : "object-contain"}`} />;
      })}
    </>
  );
}
