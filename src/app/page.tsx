import Link from "next/link";
import { FullScreenButton } from "@/components/FullScreenButton";
import { connection } from "next/server";
import { Suspense } from "react";
import { CalmTop } from "@/components/CalmTop";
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
import { NextSection } from "@/components/NextSection";
import { PROMISES } from "@/lib/how-it-works";
import { PasteHelp } from "@/components/PasteHelp";
import { HomeCheck } from "@/components/HomeCheck";
import { WhyWeBuiltIt } from "@/components/WhyWeBuiltIt";
import { EmbedHero } from "@/components/EmbedHero";
import { ElfScene3D } from "@/components/ElfScene3D";
import { InView } from "@/components/InView";
import { SleighRun3D } from "@/components/SleighRun3D";
import { SMS_LINK, StartButton } from "@/components/StartButton";
import { ChristmasThemes, ThemeSwitcher, ThemeTip, TopTabs } from "@/components/ThemeSwitcher";
import { VillainRow } from "@/components/VillainRow";
import { safeWall } from "@/lib/crowd";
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
      <NextSection />
      <EmbedHero sms={SMS_LINK} />
      {/* The first screen is the scene itself: the words and the two buttons at the top. the tree and the snow below them. */}
      <div className="flex w-full flex-col items-center gap-3">
        {/* The very top: the candy cane tabs. the Christmas theme cards (always the second row). the way to the scan box. then one line for your country. */}
        <div data-top className="top-panel flex w-full max-w-xl flex-col gap-1.5">
          {/* The candy cane bar is the main menu (Bella. 17 Dec). Calm view is a small link at the foot of the page. */}
          <CalmTop />
          <div className="fun-top">
            <TopTabs
              above={
                // Themes and the country are one small folded line so the first screen is about iMessage (a builder. 19 Dec: over-decorated).
                <details data-look className="look-details w-full">
                  <summary>🎨 Look and place</summary>
                  <ChristmasThemes />
                  <ThemeSwitcher />
                </details>
              }
            />
            <CheckShortcut />
          </div>
        </div>

        {/* Check first (two testers. 16 Dec): the paste box and START are on the first phone screen. under the tabs and themes. */}
        <div data-check-first className="relative z-[2] flex w-full max-w-xl flex-col items-center gap-1">
          <h1 className="display sticker text-center text-[1.75rem] leading-[1.05] font-bold sm:text-5xl">Scam text? Text the Elf.</h1>
          {/* iMessage first (a builder. 19 Dec: given Linq, the iMessage screen deserves the focus). The web phone below is for people without an iPhone. */}
          <p data-imessage-first className="scene-note text-center text-[15px] font-bold text-fg">Forward any weird text to the Elf in iMessage. It replies in seconds. No app. No login.</p>
          <StartButton />
          <ol data-imessage-steps className="mt-1 flex flex-wrap justify-center gap-1.5">
            {["Text START", "Forward the weird text", "NAUGHTY or NICE in seconds"].map((t, i) => (
              <li key={t} className="imsg-step">
                <b aria-hidden>{i + 1}</b>
                {t}
              </li>
            ))}
          </ol>
          <nav data-jump aria-label="More on this page" className="flex w-full max-w-md gap-1.5 overflow-x-auto pb-1">
            {[["#demo", "🎬 Demo"], ["#sleigh", "🛷 Sleigh Run"], ["#mail", "✉️ Mail room"], ["#feedback", "📝 Feedback"]].map(([h, t]) => (
              <a key={h} href={h} className="jump-chip">
                {t}
              </a>
            ))}
          </nav>
          <p data-linq-line className="scene-note text-center text-[13px] font-bold text-fg">
            Real iMessage, powered by{" "}
            <a href="https://linqapp.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
              Linq
            </a>
            .{" "}
            <Link href="/wall" className="underline underline-offset-2">
              Watch real iMessage checks
            </Link>
          </p>
          <p data-no-iphone className="scene-note mt-2 text-center text-[15px] font-bold text-fg">No iPhone? The same Elf is here on the web:</p>
          {/* The phone replaces the paste box (Bella. 18 Dec): one place to type. and it looks like iMessage. */}
          <div id="scan-top" className="flex w-full scroll-mt-12 flex-col items-center gap-3 pt-3 pb-1">
            <PhoneStage>
              <ElfChat home welcome={checkMessageRules("START", { noLinks: true }).reply} />
            </PhoneStage>
            <HomeCheck gallery={<DemoGallery />} />
            {/* The 3D sleigh flies by itself here so it can be seen (Bella. 19 Dec). Below the result and never above START. */}
            <div data-explore className="grid w-full max-w-2xl gap-5 pt-4 sm:grid-cols-2">
            <section id="sleigh" data-sleigh-teaser aria-label="Santa's Sleigh Run" className="flex w-full scroll-mt-4 flex-col items-center gap-2">
              <h2 className="display sticker text-center text-[1.5rem] leading-[1.05] font-bold sm:text-3xl">Santa&apos;s Sleigh Run</h2>
              <SleighRun3D attract />
              <p className="scene-note text-center text-[14px] font-bold text-fg">Catch the gifts. Dodge the scam traps. Each trap teaches a red flag.</p>
              <Link href="/sleigh" data-sleigh-link className="green-btn no-underline">
                🛷 Play the Sleigh Run
              </Link>
            </section>
            {/* Santa's Mail room, live on Home too. It loads only when scrolled to (Bella. 19 Dec). */}
            <section id="mail" data-mail-teaser aria-label="Santa's Mail room" className="flex w-full scroll-mt-4 flex-col items-center gap-2">
              <h2 className="display sticker text-center text-[1.5rem] leading-[1.05] font-bold sm:text-3xl">Santa&apos;s Mail Room</h2>
              <InView>
                <ElfScene3D scene="mail" caption="Your message is in the post." />
              </InView>
              <p className="scene-note text-center text-[14px] font-bold text-fg">Every message is sorted here before the Elves read it.</p>
              <a href="#scan-top" data-mail-link className="green-btn no-underline">
                ✉️ Send it your own message
              </a>
            </section>
            </div>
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
                <span className="sticker -rotate-2 text-[1.35rem] sm:text-[1.7rem]">Check Twice</span>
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
          <div data-check-with-elf className="relative z-[2] flex flex-col items-center gap-3.5">
            {/* A big way to check with the Elf right here too (Bella. 19 Dec). iMessage first. the web phone second. */}
            <StartButton />
            <a href="#scan-top" data-check-here className="green-btn no-underline">
              Or check a message here on the web
            </a>
          </div>
        </header>
        {/* Fear removers. right beside the buttons. Each one is true of the code: see README. Privacy. */}
        <p data-promises className="scene-note text-center text-[13px] font-semibold text-fg">{PROMISES}</p>
      </div>

      {/* v3.6.3: a clear window so the whole scene shows (the tree and snow. or the sun and surfboard) before the sheet starts. */}
      <div data-scene-window aria-hidden className="h-[clamp(24px,5svh,48px)] w-full" />

      {/* Everything else sits on a see-through sheet so the words read on any part of the scene. */}
      <div className="scene-sheet relative flex w-full flex-col items-center gap-10 px-3 py-8 sm:px-6 sm:py-10">
      <WhyWeBuiltIt />
      <section id="demo" aria-labelledby="demo-heading" data-home-demo className="flex w-full max-w-3xl scroll-mt-4 flex-col items-center gap-3 text-center">
        <h2 id="demo-heading" className="display sticker text-[1.8rem] leading-[1.05] font-bold sm:text-4xl">
          See it in action
        </h2>
        {/* Made from real clips of this site (video/edit/videos.json). The words are burnt into the picture. */}
        <video controls preload="none" playsInline poster="/progress/demo-home-poster.jpg" className="aspect-video w-full rounded-2xl border-[3px] border-white bg-black shadow-[0_10px_30px_rgb(0_0_0/0.4)]" aria-label="A demo with music and captions. A parcel scam is stamped NAUGHTY with its reasons and what to do next. Real texts stay NICE. Each country has its own villain.">
          <source src="/progress/demo-home.mp4" type="video/mp4" />
        </video>
        <FullScreenButton />
      </section>

      <div className="flex w-full flex-col items-center gap-3 text-center">
        <h2 className="display sticker text-[2rem] leading-[1.05] font-bold sm:text-5xl">Santa&apos;s Scam Desk</h2>
        <ThemeTip />
        <Link href="/chat" data-chat-link className="chip border-gold bg-[#fbefc9] text-[15px]">
          <span aria-hidden>💬</span> Open the chat on its own page
        </Link>
      </div>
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
        <div className="flex flex-wrap justify-center gap-2">
          <HowItWorksSheet className="chip border-gold bg-white px-5 text-[15px] font-bold text-ink" />
          <a href="https://github.com/ahaythorpe/check-twice" target="_blank" rel="noopener noreferrer" data-github-home className="chip border-white bg-[#1b1b1b] px-5 text-[15px] font-bold text-white no-underline">
            <GitHubMark /> GitHub
          </a>
        </div>
        <div className="fun-only w-full">
          <GuideBar />
        </div>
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

      <Drawer name="feedback" title="📝 Tell the Elf what to fix" open>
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
        </nav>
      </footer>
      </div>
    </main>
  );
}
