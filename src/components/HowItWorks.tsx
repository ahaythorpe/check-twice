// Three steps, so a first-time visitor knows what this is in five seconds.
const STEPS = [
  { title: "Paste it or text it", detail: "Any text, email or link that feels off." },
  { title: "The Elf checks it twice", detail: "It never opens the link." },
  { title: "Get a verdict and what to do", detail: "Scam or not, why, and how to stop it." },
];

export function HowItWorks() {
  return (
    <ol aria-label="How it works" className="grid w-full max-w-xl gap-2 text-left sm:grid-cols-3 lg:grid-cols-1">
      {STEPS.map((s, i) => (
        <li key={s.title} className="flex items-start gap-2.5 rounded-2xl border border-line bg-white/5 p-3">
          <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-gold text-sm font-extrabold text-ink">
            {i + 1}
          </span>
          <span className="text-sm leading-snug">
            <strong className="block">{s.title}</strong>
            <span className="text-muted">{s.detail}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
