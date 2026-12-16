// The Elves' light tree (Bella. 17 Dec): each Elf that finishes winds one more
// loop of light up the tree. When all five are done the heart on top glows.
// Our own drawing. Fixed dots (no random) so the server and phone match.
const DOTS = Array.from({ length: 170 }, (_, i) => {
  const t = i / 170;
  const y = 30 + Math.sqrt(t) * 130;
  const half = ((y - 24) / 136) * 62;
  return { x: 80 + Math.sin(i * 12.9898) * half, y, r: 0.6 + (i % 4) * 0.35, d: (i % 7) * 0.3 };
});
const LOOPS = ["M24 152Q80 172 136 146", "M36 130Q82 150 124 122", "M46 107Q82 124 114 98", "M56 83Q82 98 104 73", "M66 58Q82 70 94 48"];

export function LightTree({ level }: { level: number }) {
  return (
    <svg viewBox="0 0 160 178" role="img" aria-label={`${level} of 5 Elves have lit the tree`} data-light-tree={level} className="light-tree mx-auto h-44 w-auto rounded-2xl">
      {DOTS.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} className="light-dot" style={{ animationDelay: `${p.d}s`, opacity: 0.25 + level * 0.13 }} />
      ))}
      {LOOPS.map((d, i) => (
        <path key={d} d={d} pathLength={1} className={`light-loop ${i < level ? "light-on" : ""}`} />
      ))}
      <path d="M80 30C66 20 68 8 76 9q3 0 4 5q1-5 4-5c8-1 10 11-4 21z" className={`light-heart ${level >= 5 ? "light-on" : ""}`} />
    </svg>
  );
}
