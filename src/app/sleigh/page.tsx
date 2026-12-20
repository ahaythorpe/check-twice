// /sleigh: the Sleigh Run (Bella. 18 Dec). A small game that teaches the same red flags the checker uses.
// It lives on its own page so the home check and the iMessage side are never touched.
import type { Metadata } from "next";
import Link from "next/link";
import { SnowDayScene } from "@/components/HeroScene";
import { SleighRun3D } from "@/components/SleighRun3D";
import { SMS_LINK } from "@/components/StartButton";
import { TopTabs } from "@/components/ThemeSwitcher";
import { TRAPS, TRAP_NAME, flagLabel, flagLine } from "@/lib/sleigh";

export const metadata: Metadata = {
  title: "Sleigh Run · Check Twice: Santa's Scam Desk",
  description: "Steer Santa's sleigh. Catch the real gifts. Dodge the scam traps. Each trap teaches a red flag.",
};

export default function SleighPage() {
  return (
    <main className="on-snow mx-auto flex w-full max-w-xl flex-1 flex-col items-center gap-5 px-4 py-6 sm:py-12">
      <SnowDayScene />
      <TopTabs current="/sleigh" />
      {/* A clear way back out (Bella. 19 Dec): before, during and after the run. */}
      <Link href="/" data-sleigh-back className="green-btn self-start no-underline">
        ← Back to the Elf
      </Link>
      <header className="flex flex-col gap-1 text-center">
        <h1 className="display sticker text-4xl leading-tight font-bold">Sleigh Run</h1>
        <p className="scene-note text-[15px] font-bold">45 seconds. Catch the gifts. Dodge the scam traps.</p>
      </header>
      <SleighRun3D sms={SMS_LINK} />
      <section aria-labelledby="flags-heading" className="card w-full text-left">
        <h2 id="flags-heading" className="display text-xl font-bold">
          The red flags in the game
        </h2>
        <p className="mt-1 text-[14px]">Hit a trap and the run stops for two seconds with one of these. They are the same warning signs the Elf looks for.</p>
        <ul className="mt-2 flex flex-col gap-2">
          {TRAPS.map((k) => (
            <li key={k} className="rounded-xl bg-white p-3 text-[15px] ring-1 ring-line">
              <b>{TRAP_NAME[k]}.</b> <span className="text-[13px] font-bold text-[#b3202a]">{flagLabel(k)}:</span> {flagLine(k)}
            </li>
          ))}
        </ul>
      </section>
      <Link href="/#scan-top" className="green-btn no-underline">
        Check a real message
      </Link>
    </main>
  );
}
