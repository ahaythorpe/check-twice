"use client";
// One way in to the Elf agents: the same round button that sits on every page. The face is real art, never an emoji.
export const openAgents = () => document.querySelector<HTMLButtonElement>("[data-ask-elf]")?.click();

export function ElfFace() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/art/web/elf-detective.webp" alt="" width={22} height={30} loading="lazy" className="mr-1.5 inline-block h-7 w-auto align-middle" />;
}
