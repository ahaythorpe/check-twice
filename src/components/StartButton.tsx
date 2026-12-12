// One-tap START button, as a red wax seal. It only links once the real Linq
// number is set (LINQ_PHONE_E164), so nobody texts a placeholder by accident.
import { WaxSeal } from "./WaxSeal";

const LINQ_NUMBER = process.env.LINQ_PHONE_E164?.trim();
export const SMS_LINK = LINQ_NUMBER && /^\+\d{8,15}$/.test(LINQ_NUMBER) ? `sms:${LINQ_NUMBER}?&body=START` : undefined;

export function StartButton() {
  if (SMS_LINK) {
    return (
      <a href={SMS_LINK} data-start className="seal-btn animate-glow-pulse w-full max-w-xl">
        <WaxSeal className="size-9 shrink-0" />
        <span className="flex flex-col text-left leading-tight">
          <span className="text-xs font-semibold opacity-90">Prefer iMessage?</span>
          <span className="text-[17px] font-bold">Text START to the Elf</span>
        </span>
      </a>
    );
  }
  return (
    <span aria-disabled="true" data-start className="seal-btn seal-btn-off w-full max-w-xl">
      <WaxSeal className="size-9 shrink-0 grayscale" />
      <span className="flex flex-col text-left leading-tight">
        <span className="text-xs font-semibold opacity-90">Prefer iMessage?</span>
        <span className="text-[17px] font-bold">Text START to the Elf (number coming soon)</span>
      </span>
    </span>
  );
}
