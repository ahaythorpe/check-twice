// Repeat users: everyone who tested it more than once or came back to try a fix. counted
// from the notes themselves. Internal testers (other hackathon builders) and outside testers
// are labelled so the two are never mixed up.
import { NOTES } from "@/lib/story";

export function repeatUsers() {
  const by = new Map<string, { who: string; internal: boolean; notes: number; back: boolean }>();
  for (const n of NOTES) {
    if (n.part === "own") continue;
    const x = by.get(n.who) ?? { who: n.who, internal: n.part === "builder", notes: 0, back: false };
    x.notes += 1;
    x.back ||= Boolean(n.back);
    by.set(n.who, x);
  }
  return [...by.values()].filter((x) => x.notes > 1 || x.back).sort((a, b) => b.notes - a.notes || a.who.localeCompare(b.who));
}

export function CameBack() {
  const people = repeatUsers();
  const internal = people.filter((p) => p.internal).length;
  return (
    <section data-came-back aria-labelledby="back-heading" className="card flex flex-col gap-3 text-left ring-4 ring-gold">
      <h2 id="back-heading" className="display text-2xl font-semibold">
        🔁 {people.length} repeat users. They came back
      </h2>
      <p className="text-[15px] font-semibold">
        {internal} internal testers and {people.length - internal} outside testers used it again. Coming back is the best sign it is worth using.
      </p>
      <ul className="flex flex-col gap-2">
        {people.map((p) => (
          <li key={p.who} className="flex items-center justify-between gap-2 rounded-xl bg-white p-3 ring-1 ring-line">
            <span className="text-[16px] font-bold">
              {p.who}
              <span className="block text-[12px] font-semibold text-muted">{p.internal ? "Internal tester" : "Outside tester"}</span>
            </span>
            <span className="rounded-full bg-nice/15 px-2.5 py-1 text-[13px] font-bold text-nice-ink">{p.notes > 1 ? `${p.notes} rounds of testing` : "Came back"}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
