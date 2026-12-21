// One-tap START button, as a red wax seal. It only links once the real Linq
// number is set (LINQ_PHONE_E164), so nobody texts a placeholder by accident.
import { WaxSeal } from "./WaxSeal";

const LINQ_NUMBER = process.env.LINQ_PHONE_E164?.trim();
export const SMS_LINK = LINQ_NUMBER && /^\+\d{8,15}$/.test(LINQ_NUMBER) ? `sms:${LINQ_NUMBER}?&body=START` : undefined;

// +16505319005 written the way people read a number: +1 650 531 9005.
const PRETTY = LINQ_NUMBER?.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, "+1 $1 $2 $3");

export function StartButton() {
  if (SMS_LINK) {
    return (
      <span className="flex w-full max-w-xl flex-col items-center gap-1.5">
        <a href={SMS_LINK} data-start className="seal-btn animate-glow-pulse w-full">
          <WaxSeal className="size-9 shrink-0" />
          <span className="flex flex-col text-left leading-tight">
            <span className="text-xs font-semibold opacity-90">Got an iPhone? iMessage by Linq</span>
            <span className="text-[17px] font-bold">Text START to the Elf</span>
          </span>
        </a>
        {/* The number in plain sight and what to do with it (two tester notes. 15 Dec). Tapping it opens Messages too. */}
        <span className="rounded-full border-2 border-[#2a120a] bg-white px-4 py-1.5 text-center text-[14px] font-bold text-[#1b1b1b]">
          Text START. Then paste your scam.{" "}
          <a href={SMS_LINK} data-start-number className="inline-flex min-h-11 items-center font-bold whitespace-nowrap underline underline-offset-2">
            {PRETTY}
          </a>
        </span>
      </span>
    );
  }
  return (
    <span aria-disabled="true" data-start className="seal-btn seal-btn-off w-full max-w-xl">
      <WaxSeal className="size-9 shrink-0 grayscale" />
      <span className="flex flex-col text-left leading-tight">
        <span className="text-xs font-semibold opacity-90">Prefer iMessage? Number coming soon</span>
        <span className="text-[17px] font-bold">Text START to the Elf</span>
      </span>
    </span>
  );
}
