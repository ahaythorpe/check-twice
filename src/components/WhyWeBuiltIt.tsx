// A short problem statement and the three steps that answer it (Bella. 20 Dec: add a little problem statement and why it was made. Just Bella, not "we").
// Problem. the Elf. the result. Solid boxes so it reads on any theme.
export const WHY = {
  problem: "Scam texts look real, and people tap before they think.",
  answer: "So Bella made a second pair of eyes that checks twice.",
  steps: ["A scam text arrives", "The Elf checks it twice", "NAUGHTY or NICE. And what to do next."],
} as const;

export function WhyWeBuiltIt() {
  return (
    <section data-why aria-labelledby="why-heading" className="flex w-full max-w-3xl flex-col items-center gap-2 rounded-3xl bg-[#fbefc9] p-4 text-center text-ink ring-2 ring-[#d9c08a]">
      <h2 id="why-heading" className="display text-[1.35rem] leading-tight font-bold">
        Why Bella built it
      </h2>
      <p className="text-[16px] leading-snug font-semibold">
        {WHY.problem} {WHY.answer}
      </p>
      <ol className="flex w-full flex-col items-stretch gap-1.5 sm:flex-row sm:items-center sm:justify-center">
        {WHY.steps.map((s, i) => (
          <li key={s} className="flex flex-col items-center gap-1.5 sm:flex-row">
            {i > 0 && (
              <span aria-hidden className="text-[26px] leading-none font-extrabold text-[#d9663f] sm:-mx-0.5">
                <span className="sm:hidden">↓</span>
                <span className="hidden sm:inline">→</span>
              </span>
            )}
            <span className={`rounded-2xl px-3 py-2 text-[15px] leading-tight font-bold ${i === WHY.steps.length - 1 ? "border-[3px] border-solid border-[#3b7a57] bg-white text-[#2d6a48]" : "border-[3px] border-dashed border-[#c9bfa8] bg-white"}`}>{s}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
