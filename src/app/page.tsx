import Link from "next/link";
import { ChatPreview } from "@/components/ChatPreview";
import { Promises } from "@/components/Promises";
import { StartButton } from "@/components/StartButton";
import { TryIt } from "@/components/TryIt";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-6 px-5 py-8 text-center sm:py-14">
      <header className="flex flex-col items-center gap-2">
        <p className="text-sm font-semibold tracking-wide text-muted uppercase">Check Twice</p>
        <h1 className="display text-[2.15rem] leading-tight font-extrabold text-balance sm:text-6xl">Don&apos;t click it. Text it.</h1>
        <p className="max-w-md text-base text-muted sm:text-lg">
          Forward any weird text to Check Twice. Get a plain-English verdict in seconds. No app, no login.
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
