// /games: the holiday games, in their own tab (Bella. 20 Dec: the games overlapped the phone on Home, so they live here
// and are linked under every result with a gentle question).
import type { Metadata } from "next";
import Link from "next/link";
import { SnowDayScene } from "@/components/HeroScene";
import { SleighRun3D } from "@/components/SleighRun3D";
import { ElfScene3D } from "@/components/ElfScene3D";
import { InView } from "@/components/InView";
import { TopTabs } from "@/components/ThemeSwitcher";

export const metadata: Metadata = {
  title: "Holiday games · Check Twice: Santa's Scam Desk",
  description: "Stressed about a message? Take a break. Steer Santa's sleigh and dodge the scam traps, or watch the Mail Room sort a message.",
};

export default function GamesPage() {
  return (
    <main className="on-snow mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-6 px-4 py-6 sm:py-12">
      <SnowDayScene />
      <TopTabs current="/games" />
      <header className="flex flex-col gap-1 text-center">
        <h1 className="display sticker text-4xl leading-tight font-bold">Holiday games</h1>
        <p className="scene-note text-[15px] font-bold">Stressed about your message? Take a short break. The Elf keeps watch.</p>
      </header>
      <div data-games className="grid w-full gap-6 sm:grid-cols-2">
        <section id="sleigh" data-sleigh-teaser aria-label="Santa's Sleigh Run" className="flex w-full scroll-mt-4 flex-col items-center gap-2">
          <h2 className="display sticker text-center text-[1.5rem] leading-[1.05] font-bold sm:text-3xl">Santa&apos;s Sleigh Run</h2>
          <SleighRun3D attract />
          <p className="scene-note text-center text-[14px] font-bold text-fg">Catch the gifts. Dodge the scam traps. Each trap teaches a red flag.</p>
          <Link href="/sleigh" data-sleigh-link className="green-btn no-underline">
            🛷 Play the Sleigh Run
          </Link>
        </section>
        <section id="mail" data-mail-teaser aria-label="Santa's Mail room" className="flex w-full scroll-mt-4 flex-col items-center gap-2">
          <h2 className="display sticker text-center text-[1.5rem] leading-[1.05] font-bold sm:text-3xl">Santa&apos;s Mail Room</h2>
          <InView>
            <ElfScene3D scene="mail" caption="Your message is in the post." />
          </InView>
          <p className="scene-note text-center text-[14px] font-bold text-fg">Every message is sorted here before the Elves read it.</p>
          <Link href="/#scan-top" data-mail-link className="green-btn no-underline">
            ✉️ Send it your own message
          </Link>
        </section>
      </div>
    </main>
  );
}
