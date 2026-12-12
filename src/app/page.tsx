import Link from "next/link";
import { HeroArt } from "@/components/HeroArt";
import { ChatPreview } from "@/components/ChatPreview";
import { Promises } from "@/components/Promises";
import { StartButton } from "@/components/StartButton";
import { TryIt } from "@/components/TryIt";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-6 px-5 py-8 text-center sm:py-14">
      <header className="animate-rise flex flex-col items-center gap-2">
        <p className="sticker -rotate-2 text-[1.6rem] sm:text-[1.9rem]">Check Twice</p>
        <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">Santa&apos;s Scam Desk</p>
        <h1 className="display mt-2 text-[2.3rem] leading-[1.05] font-bold sm:text-6xl">Don&apos;t click it. Text it.</h1>
        <HeroArt />
        <p className="max-w-md text-base text-muted sm:text-lg">
          Forward any weird text. An Elf checks it twice and stamps it in seconds. No app, no login.
        </p>
      </header>
      <ChatPreview />
      <StartButton />
      <Promises />
      <hr className="my-4 w-full max-w-xl border-line" />
      <TryIt />
      <footer className="mt-6 flex w-full max-w-xl flex-wrap justify-center gap-x-5 gap-y-2 border-t border-line pt-5 text-sm font-semibold">
        <Link href="/learned" className="underline underline-offset-4">
          What we learned
        </Link>
      </footer>
    </main>
  );
}
