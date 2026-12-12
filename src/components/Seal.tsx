// Wax seal with the stamp word and an icon (never colour alone).
// The stamp says REJECT, APPROVE or NOT SURE; the verdict is NAUGHTY, NICE or NOT SURE.
import type { Verdict } from "@/lib/brain";

const SEAL: Record<Verdict, { word: string; icon: string; wax: string; text: string; ring: string }> = {
  NAUGHTY: { word: "REJECT", icon: "✕", wax: "var(--naughty)", text: "#fff", ring: "var(--naughty)" },
  NOT_SURE: { word: "NOT SURE", icon: "?", wax: "var(--unsure)", text: "var(--evergreen)", ring: "var(--unsure-ink)" },
  NICE: { word: "APPROVE", icon: "✓", wax: "var(--nice-ink)", text: "#fff", ring: "var(--nice)" },
};

// Under 56px the word no longer fits on the wax, so small seals show the icon only
// (always put the word next to a small seal).
export function SealFace({ verdict, size = 96 }: { verdict: Verdict; size?: number }) {
  const mini = size < 56;
  const s = SEAL[verdict];
  return (
    <div
      role="img"
      aria-label={`Seal: ${s.word}`}
      className="relative grid shrink-0 place-items-center rounded-full font-bold"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${s.wax} 70%, white), ${s.wax} 60%)`,
        color: s.text,
        boxShadow: `inset 0 0 0 ${size * 0.06}px color-mix(in srgb, ${s.wax} 80%, black), 0 4px 10px rgb(0 0 0 / 0.18)`,
      }}
    >
      <span aria-hidden className="leading-none" style={{ fontSize: size * (mini ? 0.5 : 0.34) }}>
        {s.icon}
      </span>
      {!mini && (
        <span aria-hidden className="absolute bottom-[18%] tracking-wider" style={{ fontSize: Math.max(9, size * 0.11) }}>
          {s.word}
        </span>
      )}
    </div>
  );
}

export { SEAL };
