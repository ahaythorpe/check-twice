// /chat: the whole iMessage conversation on the web, inside an iPhone, for
// people who do not have one. Same brain, same replies (docs/NEXT_BUILD.md item 8).
import type { Metadata } from "next";
import Link from "next/link";
import { ElfChat } from "@/components/ElfChat";
import { StartButton } from "@/components/StartButton";
import { checkMessageRules } from "@/lib/brain";

export const metadata: Metadata = {
  title: "Chat with the Elf · Naughty or Nice?",
  description: "No iPhone? Paste any weird text or email or link and chat with the Elf here. Free. No sign-up. It never opens your links.",
};

export default function Chat() {
  // The Elf's opening line is the one iMessage sends when you text START.
  const welcome = checkMessageRules("START", { noLinks: true }).reply; // the same first reply as iMessage, in Plain Words
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center gap-3 px-4 py-4 sm:py-8">
      <header className="flex w-full flex-col items-center gap-1 text-center">
        <Link href="/" className="text-[13px] font-semibold tracking-wide text-muted uppercase hover:text-gold">
          ← Naughty or Nice?
        </Link>
        <h1 className="display text-[1.7rem] leading-tight font-bold sm:text-4xl">Chat with the Elf</h1>
        <p className="text-[15px] font-semibold sm:text-base">
          No iPhone needed. Paste a weird message. <span className="text-gold">Same Elf. Same answers.</span>
        </p>
      </header>
      <ElfChat welcome={welcome} />
      <p className="text-center text-[13px] text-muted">Free. No sign-up. The Elf never opens your links.</p>
      <StartButton />
    </main>
  );
}
