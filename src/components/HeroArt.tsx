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

export function HeroArt() {
  return (
    <div className="relative -z-10 grid h-24 w-44 place-items-center sm:h-36 sm:w-64">
      {/* Glow halo */}
      <span aria-hidden className="hero-halo absolute size-24 rounded-full sm:size-36" />
      {/* Elf peeking from behind the seal */}
      <div className="animate-bob absolute right-1 bottom-0 w-14 sm:right-3 sm:w-20">
        {ELF_ART ? <Image src={ELF_ART} alt="Elf detective" width={160} height={180} className="h-auto w-full" /> : <Elf className="h-auto w-full drop-shadow-lg" />}
      </div>
      <div className="animate-float relative size-20 drop-shadow-[0_10px_18px_rgb(0_0_0/0.45)] sm:size-32">
        {SEAL_ART ? <Image src={SEAL_ART} alt="Red wax seal" width={256} height={256} priority className="size-full" /> : <WaxSeal className="size-full" />}
      </div>
    </div>
  );
}
