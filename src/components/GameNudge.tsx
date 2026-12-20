// A gentle link under every result (Bella. 20 Dec: "stressed about your message? want a holiday game?").
import Link from "next/link";

export const NUDGE = { question: "Stressed about your message? Want a holiday game?", button: "🎮 Play a holiday game" };

export function GameNudge() {
  return (
    <p data-game-nudge className="flex flex-col items-center gap-2 rounded-2xl bg-[#fbefc9] px-3 py-3 text-center text-ink ring-2 ring-[#d9c08a]">
      <span className="text-[16px] font-bold">{NUDGE.question}</span>
      <Link href="/games" className="green-btn no-underline">
        {NUDGE.button}
      </Link>
    </p>
  );
}
