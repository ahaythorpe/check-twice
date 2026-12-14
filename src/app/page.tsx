import Link from "next/link";
import { ChatPreview } from "@/components/ChatPreview";
import { previewScript } from "@/lib/webchat";
import { DemoGallery } from "@/components/DemoGallery";
import { GuideBar } from "@/components/GuideBar";
import { PhoneStage, SealArt } from "@/components/HeroArt";
import { HowItWorks } from "@/components/HowItWorks";
import { PasteHelp } from "@/components/PasteHelp";
import { ScanBox } from "@/components/ScanBox";
import { StartButton } from "@/components/StartButton";
import { canReadScreenshots } from "@/lib/llm";

// Core flow first (docs/PRD.md): say what it is, then the real scan box, with
// the START button right beside it (laptop) or right under it (phone). The
// iMessage mockup further down is decoration.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center gap-3.5 overflow-x-clip px-4 pt-4 pb-24 sm:pt-8">
      <div className="grid w-full grid-cols-1 items-start justify-items-center gap-3.5 lg:grid-cols-2 lg:gap-x-10 lg:gap-y-5">
        <header className="animate-rise flex flex-col items-center gap-2 text-center lg:col-start-1 lg:row-start-1 lg:items-start lg:pt-3 lg:text-left">
          <div className="flex items-center gap-2.5">
            <span className="animate-float size-10 drop-shadow-[0_4px_10px_rgb(200_16_46/0.6)] sm:size-12">
              <SealArt />
            </span>
            <span className="flex flex-col items-start gap-1">
              <span className="sticker -rotate-2 text-[1.35rem] sm:text-[1.7rem]">Naughty or Nice?</span>
              <span className="text-[10px] font-bold tracking-[0.2em] text-gold uppercase sm:text-xs">Santa&apos;s Scam Desk</span>
            </span>
          </div>
          <h1 className="display sticker text-[1.7rem] leading-[1.08] font-bold sm:text-5xl lg:text-[3.1rem]">Is that message a scam?</h1>
          {/* The one line a visitor gets in three seconds: what to do, what you get, what it costs. */}
          <p className="max-w-md text-base leading-snug font-semibold sm:text-xl">
            Forward a dodgy text. <span className="text-gold">Get NAUGHTY or NICE in seconds.</span> Free.
          </p>
        </header>

        <div id="scan-top" className="w-full max-w-xl scroll-mt-12 lg:col-start-2 lg:row-span-3 lg:row-start-1">
          <ScanBox canReadImages={canReadScreenshots()} />
        </div>

        <div className="flex w-full max-w-xl flex-col items-center gap-1.5 lg:col-start-1 lg:row-start-2 lg:items-start">
          <StartButton />
          {/* Fear removers, right beside the buttons. Each one is true of the code: see README, Privacy. */}
          <p data-promises className="text-center text-[13px] font-semibold text-fg lg:text-left">Free · No sign-up · Never opens links · Never stores your number</p>
          <p className="text-[13px] text-muted">On your iPhone one tap opens iMessage with START typed in.</p>
          <PasteHelp />
        </div>

        <div className="w-full max-w-xl lg:col-start-1 lg:row-start-3">
          <HowItWorks />
        </div>
      </div>

      <DemoGallery />

      <section aria-labelledby="text-heading" className="mt-8 flex w-full flex-col items-center gap-3 text-center">
        <h2 id="text-heading" className="display sticker text-[2rem] leading-[1.05] font-bold sm:text-5xl">
          Don&apos;t click it. Text it.
        </h2>
        <p className="max-w-md text-base text-muted sm:text-lg">Forward any weird text in iMessage. The Elf stamps it in seconds. No app. No login.</p>
        <PhoneStage>
          <ChatPreview lines={previewScript()} />
        </PhoneStage>
        <Link href="/chat" data-chat-link className="chip mt-7 border-gold bg-gold/15 text-[15px]">
          <span aria-hidden>💬</span> No iPhone? Chat with the Elf here
        </Link>
      </section>

      <footer className="mt-8 flex w-full max-w-xl flex-wrap justify-center gap-x-5 gap-y-2 border-t border-line pt-5 text-sm font-semibold">
        <Link href="/wall" className="underline underline-offset-4">
          The Naughty List
        </Link>
        <Link href="/trust" className="underline underline-offset-4">
          Trust
        </Link>
        <Link href="/progress" className="underline underline-offset-4">
          Progress
        </Link>
        <Link href="/learned" className="underline underline-offset-4">
          What we learned
        </Link>
      </footer>
      <GuideBar />
    </main>
  );
}
