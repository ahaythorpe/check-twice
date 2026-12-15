// Art for the iMessage mockup: the brand wax seal and Bella's Elf detective.
import { WaxSeal } from "./WaxSeal";

export function SealArt() {
  return <WaxSeal className="size-full" />;
}

export function ElfArt() {
  // Bella's three blink frames (15 Dec) as one strip. CSS steps through them: eyes open. half. shut. Reduce Motion gets the open eyes.
  return <span role="img" aria-label="The Detective Elf with a magnifying glass" className="sprite-elf block w-full drop-shadow-[0_8px_12px_rgb(0_0_0/0.45)]" />;
}

// The phone mockup with the art around it: the seal floats on the top corner
// and the Elf stands on top of the phone on a small screen and beside it on a wide one. never over the chat or its Send button.
export function PhoneStage({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto mt-[4.5rem] w-full max-w-[19rem] sm:mt-12">
      <span aria-hidden className="hero-halo absolute -top-12 -left-6 size-16 rounded-full" />
      {/* Sits above the phone's corner so it never covers the clock in the status bar. */}
      <div className="animate-float absolute -top-[3.4rem] -left-6 z-10 size-[4.25rem] drop-shadow-[0_8px_14px_rgb(0_0_0/0.5)]">
        <SealArt />
      </div>
      <div className="animate-bob absolute -top-[4.3rem] right-2 z-10 w-[4.5rem] sm:top-auto sm:-right-44 sm:-bottom-4 sm:w-44">
        <ElfArt />
      </div>
      {children}
    </div>
  );
}
