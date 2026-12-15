// Three steps, so a first-time visitor knows what this is in five seconds.
const STEPS = [
  { title: "Paste it or text it", detail: "Any text or email or link that feels off this Christmas." },
  { title: "The Elf checks it twice", detail: "Just like the list. It never opens the link." },
  { title: "Get a verdict and what to do", detail: "Scam or not. Why. And how to stop it." },
];

export function HowItWorks() {
  return (
    <ol aria-label="How it works" className="grid w-full max-w-xl gap-2 text-left sm:grid-cols-3 lg:grid-cols-1">
      {STEPS.map((s) => (
        <li key={s.title} className="flex items-start gap-2.5 rounded-2xl border border-line bg-[var(--panel)] p-3">
          {/* The number is drawn by CSS from the list itself. A number typed here as well made readers see "1. 1 Paste it". */}
          <span aria-hidden className="how-num grid size-7 shrink-0 place-items-center rounded-full bg-gold text-sm font-extrabold text-ink" />
          <span className="text-sm leading-snug">
            <strong className="block">{s.title}</strong>
            <span className="text-muted">{s.detail}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
