// Hero art: the wax seal floating in a red and gold glow, with the Elf
// detective peeking from the side. Uses Bella's images from public/art when
// they exist (seal.png, elf.png); otherwise the SVG stand-ins.
import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { Elf } from "./Elf";
import { WaxSeal } from "./WaxSeal";

const art = (name: string) => (existsSync(join(process.cwd(), "public", "art", name)) ? `/art/${name}` : undefined);
const SEAL_ART = art("seal.png");
const ELF_ART = art("elf.png");

export function SealArt() {
  return SEAL_ART ? <Image src={SEAL_ART} alt="Red wax seal" width={256} height={256} priority className="size-full" /> : <WaxSeal className="size-full" />;
}

export function ElfArt() {
  return ELF_ART ? <Image src={ELF_ART} alt="Elf detective" width={160} height={180} className="h-auto w-full" /> : <Elf className="h-auto w-full drop-shadow-lg" />;
}

// Desktop and tablet: the art sits between the headline and the copy.
export function HeroArt() {
  return (
    <div className="relative -z-10 grid h-36 w-64 place-items-center max-sm:hidden">
      <span aria-hidden className="hero-halo absolute size-36 rounded-full" />
      <div className="animate-bob absolute right-3 bottom-0 w-20">
        <ElfArt />
      </div>
      <div className="animate-float relative size-32 drop-shadow-[0_10px_18px_rgb(0_0_0/0.45)]">
        <SealArt />
      </div>
    </div>
  );
}

// The phone mockup with the art around it. On a phone the seal floats on the
// top corner and the Elf peeks from the side, so the START button below stays
// above the fold.
export function PhoneStage({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-[19.5rem] max-sm:mt-3 sm:max-w-sm">
      <span aria-hidden className="hero-halo absolute -top-6 -left-5 size-16 rounded-full sm:hidden" />
      <div className="animate-float absolute -top-7 -left-5 z-10 size-[4.25rem] drop-shadow-[0_8px_14px_rgb(0_0_0/0.5)] sm:hidden">
        <SealArt />
      </div>
      <div className="animate-bob absolute -right-5 -bottom-4 z-10 w-14 sm:hidden">
        <ElfArt />
      </div>
      {children}
    </div>
  );
}
