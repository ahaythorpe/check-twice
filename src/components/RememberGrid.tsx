// Do I remember it? (Bella. 17 Dec): the things worth remembering as pictures.
// One picture. a few words and a link to see each one working.
import Link from "next/link";
import { characterArt } from "@/lib/art";
import { LightTree } from "./LightTree";

const art = (slug: string) => characterArt(slug);

const THINGS: { title: string; line: string; href: string; see: string; src?: string; tree?: boolean }[] = [
  { title: "Just text it", line: "Real iMessage by Linq. No app.", href: "/#scan-top", see: "Text the Elf", src: art("postie-elf") },
  { title: "Elves light the tree", line: "Watch five agents check it.", href: "/#scan-top", see: "Ask the Elf", tree: true },
  { title: "Catch the villain", line: "Finish the steps and the net drops.", href: "/#scan-top", see: "Try a scam", src: art("bin-chicken") },
  { title: "Show me how", line: "One step at a time with links.", href: "/#scan-top", see: "Start a guide", src: art("sheriff-elf") },
  { title: "Proof on every warning", line: "Links to official pages.", href: "/#scan-top", see: "See proof", src: art("nerd-elf") },
  { title: "Ten languages", line: "Scams caught beyond English.", href: "/trust#languages", see: "See the proof", src: art("globe-elf") },
  { title: "Your own country", line: "Its Santa. Its villains. Its report line.", href: "/wall", see: "Meet them", src: art("world-santa") },
  { title: "Hand painted Christmas", line: "Snow. beach and snow globe themes.", href: "/", see: "Flip themes", src: "/art/scenes/snow-globe-thumb.webp" },
  { title: "Misses shown openly", line: "The score and what it gets wrong.", href: "/trust", see: "Check us", src: art("detective-elf-au") },
];

export function RememberGrid() {
  return (
    <ul data-remember className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {THINGS.map((t) => (
        <li key={t.title} className="flex">
          <Link href={t.href} className="card candy-frame flex w-full flex-col items-center gap-1.5 !p-3 text-center no-underline">
            <span className="grid h-32 place-items-center [&>svg]:h-32">
              {t.tree ? (
                <LightTree level={5} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={t.src} alt="" width={128} height={128} loading="lazy" className="size-32 rounded-2xl object-contain" />
              )}
            </span>
            <b className="display text-[19px] leading-tight text-ink">{t.title}</b>
            <span className="text-[14px] leading-snug text-ink">{t.line}</span>
            <span className="mt-auto rounded-full bg-[#1b1b1b] px-3 py-1 text-[13px] font-bold text-white">{t.see} →</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
