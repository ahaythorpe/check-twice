import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { CalmTop, FunSwitch } from "@/components/CalmTop";
import { CheckShortcut } from "@/components/CheckShortcut";
import { DemoGallery } from "@/components/DemoGallery";
import { ElfChat } from "@/components/ElfChat";
import { GitHubMark } from "@/components/GitHubMark";
import { GuideBar } from "@/components/GuideBar";
import { PhoneStage, SealArt } from "@/components/HeroArt";
import { HeroScene } from "@/components/HeroScene";
import { Elf3D } from "@/components/Elf3D";
import { Drawer } from "@/components/Drawer";
import { FeedbackForm } from "@/components/FeedbackForm";
import { FeedbackLog } from "@/components/FeedbackLog";
import { HowItWorks } from "@/components/HowItWorks";
import { HowItWorksSheet } from "@/components/HowItWorksSheet";
import { PROMISES } from "@/lib/how-it-works";
import { PasteHelp } from "@/components/PasteHelp";
import { ScanBox } from "@/components/ScanBox";
import { StartButton } from "@/components/StartButton";
import { ChristmasThemes, ThemeSwitcher, ThemeTip, TopTabs } from "@/components/ThemeSwitcher";
import { VillainRow } from "@/components/VillainRow";
import { safeWall } from "@/lib/crowd";
import { canReadScreenshots } from "@/lib/llm";
import { checkMessageRules } from "@/lib/brain";

// The layout of Bella's regional themes canvas (14 Dec): pick your country.
// the Christmas scene behind the whole page with what this is and the START button. what it looks
// like in iMessage. try it here. who the Elf is after. the Naughty List and
// Krampus's sack. then what we learned. One column on every screen.

// Real numbers only. The sack shows what scams asked people for this week. and
// is left out altogether while that is nothing.
async function LiveCounts() {
  await connection();
  const wall = await safeWall();
  return (
    <section aria-labelledby="list-heading" className="flex w-full max-w-xl flex-col gap-3">
      <h2 id="list-heading" className="display sticker text-center text-[1.7rem] leading-tight font-bold">
        The Naughty List
      </h2>
      <div className={`grid gap-2.5 ${wall.askedThisWeek > 0 ? "grid-cols-2" : "grid-cols-1"}`}>
        <Link href="/wall" className="card flex flex-col items-center gap-1 !p-4 text-center no-underline">
          <span className="display text-4xl font-bold text-naughty">{wall.caughtThisWeek}</span>
          <span className="text-[13px] font-semibold">stamped NAUGHTY in iMessage this week</span>
          <span className="text-[13px] font-bold underline underline-offset-4">See the list</span>
        </Link>
        {wall.askedThisWeek > 0 && (
          <div data-sack className="card flex flex-col items-center gap-1 !p-4 text-center">
            <picture>
              {/* Krampus swings his sack once. Reduce Motion gets the still. */}
              <source srcSet="/art/gif/krampus-sack-still.png" media="(prefers-reduced-motion: reduce)" />
              <img src="/art/gif/krampus-sack-once.gif" alt="" width={56} height={56} className="size-14 object-contain" />
            </picture>
            <span className="display text-3xl font-bold">${wall.askedThisWeek.toLocaleString("en-AU")}</span>
            <span className="text-[13px] font-semibold">in Krampus&apos;s sack: what those scams asked for</span>
          </div>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center gap-6 overflow-x-clip px-3 pt-2 pb-8 sm:px-4 sm:pt-5">
      {/* The scene is the background of the whole page. not a picture in a box (Bella. 15 Dec). */}
      <HeroScene />
      {/* The first screen is the scene itself: the words and the two buttons at the top. the tree and the snow below them. */}
      <div className="flex w-full flex-col items-center gap-3">
        {/* The very top: the candy cane tabs. the Christmas theme cards (always the second row). the way to the scan box. then one line for your country. */}
        <div data-top className="top-panel flex w-full max-w-xl flex-col gap-1.5">
          {/* The candy cane bar is the main menu (Bella. 17 Dec). Calm view is a small link at the foot of the page. */}
          <CalmTop />
          <div className="fun-top">
            <TopTabs />
            <CheckShortcut />
          </div>
        </div>

        {/* Check first (two testers. 16 Dec): the paste box and START are on the first phone screen. under the tabs and themes. */}
        <div data-check-first className="relative z-[2] flex w-full max-w-xl flex-col items-center gap-1">
          <h1 className="display sticker text-center text-[1.55rem] leading-[1.05] font-bold sm:text-5xl">Is that message a scam?</h1>
          {/* Linq is the main way in: the real message in Messages. The box below is for everyone else (Bella. 17 Dec). */}
          <StartButton />
          <p data-no-iphone className="scene-note mt-2 text-center text-[15px] font-bold text-fg">No iPhone? Paste it here and check it.</p>
          <div id="scan-top" className="w-full scroll-mt-12 pt-4 pb-1 sm:pt-14">
            <ScanBox canReadImages={canReadScreenshots()} />
          </div>
          {/* Nothing important should be missed: one tap to each part (Bella. 17 Dec). */}
          <nav aria-label="Jump to" data-jump className="mt-2 grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
            {[["▶ Watch the demo", "#demo-heading"], ["📈 Progress", "/progress"], ["💬 Feedback", "/learned"], ["🛡️ Trust and tests", "/trust"]].map(([label, href]) => (
              <Link key={href} href={href} className="chip min-h-12 justify-center border-ink bg-white text-center text-[15px] font-bold text-ink no-underline">
                {label}
              </Link>
            ))}
          </nav>
          {/* Box first and themes below it (@wang-5). The gap above them is the window onto the scene. */}
          <div data-themes-below className="fun-top themes-below relative z-[2] max-w-xl">
            <ChristmasThemes />
            <ThemeSwitcher />
          </div>
        </div>

        {/* The scene and what this is. */}
        <header aria-label="Christmas scene" className="hero-open animate-rise relative flex w-full max-w-xl flex-col gap-5 p-1 pt-1 text-center sm:gap-7 sm:pt-6">
          <div className="relative z-[2] flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-2.5">
              <span className="animate-float size-10 drop-shadow-[0_4px_10px_rgb(200_16_46/0.6)] sm:size-12">
                <SealArt />
              </span>
              <span className="flex flex-col items-start gap-1">
                <span className="sticker -rotate-2 text-[1.35rem] sm:text-[1.7rem]">Naughty or Nice?</span>
                <span className="hero-kicker text-[10px] font-bold tracking-[0.2em] uppercase sm:text-xs">Santa&apos;s Scam Desk</span>
              </span>
              {/* v3.6: the 3D Elf. Loads after first paint. the drawn Elf shows until then. */}
              <Elf3D size={96} />
            </div>
            {/* The one line a visitor gets in three seconds: what to do. what you get. what it costs. */}
            {/* Black on white so it reads over any part of the scene: the white surfboard hid white words (Bella. 15 Dec). */}
            <p data-hero-sub className="hero-sub max-w-md text-base leading-snug font-bold sm:text-xl">Forward a dodgy text. Get NAUGHTY or NICE in seconds. Free.</p>
          </div>
          {/* A clear window onto the scene above the buttons (Bella. 16 Dec). It grows on a tall screen and never pushes START off a short one. */}
          <div aria-hidden data-scene-window="above" className="scene-window-above" />
          <div className="relative z-[2] flex flex-col items-center gap-3.5">
          </div>
        </header>
        {/* Fear removers. right beside the buttons. Each one is true of the code: see README. Privacy. */}
        <p data-promises className="scene-note text-center text-[13px] font-semibold text-fg">{PROMISES}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <HowItWorksSheet className="chip border-gold bg-white px-5 text-[15px] font-bold text-ink" />
          <a href="https://github.com/ahaythorpe/check-twice" target="_blank" rel="noopener noreferrer" data-github-home className="chip border-white bg-[#1b1b1b] px-5 text-[15px] font-bold text-white no-underline">
            <GitHubMark /> GitHub
          </a>
        </div>
        {/* The guided tour sits in the page. It never floats over anything (v3.5.5). */}
        <div className="fun-only w-full">
          <GuideBar />
        </div>
      </div>

      {/* v3.6.3: a clear window so the whole scene shows (the tree and snow. or the sun and surfboard) before the sheet starts. */}
      <div data-scene-window aria-hidden className="h-[clamp(160px,42svh,420px)] w-full" />

      {/* Everything else sits on a see-through sheet so the words read on any part of the scene. */}
      <div className="scene-sheet relative flex w-full flex-col items-center gap-10 px-3 py-8 sm:px-6 sm:py-10">
      <section aria-labelledby="demo-heading" data-home-demo className="flex w-full max-w-3xl flex-col items-center gap-3 text-center">
        <h2 id="demo-heading" className="display sticker text-[1.8rem] leading-[1.05] font-bold sm:text-4xl">
          See it in action
        </h2>
        {/* Made from real clips of this site (video/edit/videos.json). The words are burnt into the picture. */}
        <video controls preload="none" playsInline poster="/progress/demo-home-poster.jpg" className="aspect-video w-full rounded-2xl border-[3px] border-white bg-black shadow-[0_10px_30px_rgb(0_0_0/0.4)]" aria-label="A demo with music and captions. A parcel scam is stamped NAUGHTY with its reasons and what to do next. Real texts stay NICE. Each country has its own villain.">
          <source src="/progress/demo-home.mp4" type="video/mp4" />
        </video>
      </section>

      <section aria-labelledby="text-heading" className="flex w-full flex-col items-center gap-3 text-center">
        <h2 id="text-heading" className="display sticker text-[2rem] leading-[1.05] font-bold sm:text-5xl">
          Don&apos;t click it. Text it.
        </h2>
        <p className="scene-note max-w-md !rounded-2xl text-base text-fg sm:text-lg">This phone is live. Paste a weird message and the Elf answers. Same Elf as iMessage.</p>
        <ThemeTip />
        <PhoneStage>
          {/* The real chat. not a recording: it talks to the same brain as iMessage and opens with the reply START gets there. */}
          <ElfChat home welcome={checkMessageRules("START", { noLinks: true }).reply} />
        </PhoneStage>
        <Link href="/chat" data-chat-link className="chip mt-7 border-gold bg-gold/15 text-[15px]">
          <span aria-hidden>💬</span> Open the chat on its own page
        </Link>
      </section>
      </div>

      {/* v3.16.6 Room for the Globe: clear gaps between the sheets so the globe and the trees show whole. Never any words in a gap. */}
      <div data-scene-gap aria-hidden className="scene-gap scene-gap-tall" />

      <div className="scene-sheet relative flex w-full flex-col items-center gap-10 px-3 py-8 sm:px-6 sm:py-10">

      <Drawer name="more" title="🎁 More ways to check">
      <section aria-labelledby="try-heading" className="flex w-full flex-col items-center gap-3.5">
        <h2 id="try-heading" className="display sticker text-center text-[2rem] leading-[1.05] font-bold sm:text-5xl">
          More ways to check
        </h2>
        <div className="flex w-full max-w-xl flex-col items-center gap-1.5">
          <p className="text-[13px] text-muted">On your iPhone one tap opens iMessage with START typed in.</p>
          <PasteHelp />
        </div>
        <div className="w-full max-w-xl">
          <HowItWorks />
        </div>
        <DemoGallery />
      </section>
      </Drawer>
      </div>

      <div data-scene-gap aria-hidden className="scene-gap" />

      <div className="scene-sheet relative flex w-full flex-col items-center gap-10 px-3 py-8 sm:px-6 sm:py-10">

      <Drawer name="cast" title="🎅 Meet the cast">
      <VillainRow />
      </Drawer>

      <Drawer name="list" title="📜 The Naughty List">
      <Suspense fallback={null}>
        <LiveCounts />
      </Suspense>
      </Drawer>

      <Drawer name="feedback" title="📝 Feedback form and logs">
      <FeedbackForm />
      <Suspense fallback={null}>
        <FeedbackLog />
      </Suspense>
      </Drawer>
      </div>

      <div data-scene-gap aria-hidden className="scene-gap scene-gap-sm" />

      <div className="scene-sheet relative flex w-full flex-col items-center gap-10 px-3 py-8 sm:px-6 sm:py-10">

      <footer aria-labelledby="learn-heading" className="flex w-full max-w-xl flex-col items-center gap-3 border-t border-line pt-6">
        <h2 id="learn-heading" className="display sticker text-[1.6rem] font-bold">
          What we learned
        </h2>
        <p className="scene-note max-w-md text-center text-[14px]">Real notes drive our versions. See what people said and what we changed.</p>
        <nav aria-label="Footer" className="flex w-full flex-col items-center gap-3 text-[15px] font-semibold">
          <Link href="/learned#notes" data-learned-link className="chip w-full max-w-sm justify-center border-gold bg-white text-[15px] font-bold text-ink no-underline">
            See what we learned
          </Link>
          <a href="https://github.com/ahaythorpe/check-twice" target="_blank" rel="noopener noreferrer" data-github-progress className="chip w-full max-w-sm justify-center border-white bg-[#1b1b1b] text-[15px] font-bold text-white no-underline">
            <GitHubMark /> See the code on GitHub
          </a>
          {/* For anyone who finds the top too busy (Shane. 16 Dec). */}
          <FunSwitch className="scene-note underline underline-offset-4" />
        </nav>
      </footer>
      </div>
    </main>
  );
}
