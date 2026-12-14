// A character's picture. When Bella has not drawn it yet this shows a clear
// placeholder instead of an emoji: a parchment card with a gold dashed ring
// and the name. The prompt to make the picture is in docs/art-requests.md.
import { CHARACTERS, characterArt } from "@/lib/art";

export function ArtComing({ name, size = 72 }: { name: string; size?: number }) {
  return (
    <span
      data-art-coming
      role="img"
      aria-label={`${name}. Art coming.`}
      className="grid shrink-0 place-items-center rounded-xl bg-[#f4ecd8] p-1 text-center leading-tight font-bold text-[#5a3a12] shadow-[0_2px_4px_rgb(0_0_0/0.25)]"
      style={{ width: size, height: size, outline: "2px dashed #F2C14E", outlineOffset: -5, fontSize: Math.max(9, size * 0.14) }}
    >
      <span>
        {name}.
        <span className="block font-medium opacity-80">Art coming.</span>
      </span>
    </span>
  );
}

export function CharacterArt({ slug, name, size = 72, className = "" }: { slug: string; name?: string; size?: number; className?: string }) {
  const src = characterArt(slug);
  const label = name ?? (CHARACTERS as Record<string, string>)[slug] ?? slug;
  if (!src) return <ArtComing name={label} size={size} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={label} width={size} height={size} className={`shrink-0 object-contain ${className}`} style={{ width: size, height: size }} />;
}
