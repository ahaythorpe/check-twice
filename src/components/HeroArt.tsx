// Art for the iMessage mockup: the brand wax seal and Bella's Elf detective.
import Image from "next/image";
import { WaxSeal } from "./WaxSeal";

export function SealArt() {
  return <WaxSeal className="size-full" />;
}

export function ElfArt() {
  return <Image src="/art/web/elf-detective.webp" alt="The Detective Elf with a magnifying glass" width={560} height={560} className="h-auto w-full drop-shadow-[0_8px_12px_rgb(0_0_0/0.45)]" />;
}

// The phone mockup with the art around it: the seal floats on the top corner
// and the Elf stands beside the phone.
export function PhoneStage({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto mt-3 w-full max-w-[19.5rem] sm:max-w-sm">
      <span aria-hidden className="hero-halo absolute -top-6 -left-5 size-16 rounded-full" />
      <div className="animate-float absolute -top-7 -left-5 z-10 size-[4.25rem] drop-shadow-[0_8px_14px_rgb(0_0_0/0.5)]">
        <SealArt />
      </div>
      <div className="animate-bob absolute -right-9 -bottom-5 z-10 w-28 sm:-right-24 sm:w-44">
        <ElfArt />
      </div>
      {children}
    </div>
  );
}
