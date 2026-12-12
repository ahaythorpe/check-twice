import Link from "next/link";
import { ChatPreview } from "@/components/ChatPreview";
import { PhoneStage, SealArt } from "@/components/HeroArt";
import { Promises } from "@/components/Promises";
import { ScanBox } from "@/components/ScanBox";
import { StartButton } from "@/components/StartButton";
import { canReadScreenshots } from "@/lib/llm";

// Core flow first (docs/PRD.md): the real scan box leads the page, the START
// button sits right under it, and the iMessage mockup below is decoration.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-3.5 px-4 py-4 text-center sm:gap-5 sm:py-10">
      <header className="animate-rise flex flex-col items-center gap-2.5">
        <div className="flex items-center gap-2.5">
          <span className="animate-float size-10 drop-shadow-[0_4px_10px_rgb(200_16_46/0.6)] sm:size-12">
            <SealArt />
          </span>
          <span className="flex flex-col items-start gap-1">
            <span className="sticker -rotate-2 text-[1.35rem] sm:text-[1.7rem]">Check Twice</span>
            <span className="text-[10px] font-bold tracking-[0.2em] text-gold uppercase sm:text-xs">Santa&apos;s Scam Desk</span>
          </span>
        </div>
        <h1 className="display text-[1.65rem] leading-[1.08] font-bold sm:text-5xl">Got a weird message? Let the Elf check it twice.</h1>
      </header>

      <ScanBox canReadImages={canReadScreenshots()} />
      <StartButton />
      <Promises />

      <section aria-labelledby="text-heading" className="mt-8 flex w-full flex-col items-center gap-3">
        <h2 id="text-heading" className="display text-[2rem] leading-[1.05] font-bold sm:text-5xl">
          Don&apos;t click it. Text it.
        </h2>
        <p className="max-w-md text-base text-muted sm:text-lg">Forward any weird text in iMessage. The Elf stamps it in seconds. No app, no login.</p>
        <PhoneStage>
          <ChatPreview />
        </PhoneStage>
      </section>

      <footer className="mt-8 flex w-full max-w-xl flex-wrap justify-center gap-x-5 gap-y-2 border-t border-line pt-5 text-sm font-semibold">
        <Link href="/learned" className="underline underline-offset-4">
          What we learned
        </Link>
      </footer>
    </main>
  );
}
