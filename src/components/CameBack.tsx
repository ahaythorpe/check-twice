// Repeat testers: everyone who tested it more than once or came back to try a fix. counted
// from the notes themselves. Internal testers (other hackathon builders) and outside testers
// are labelled so the two are never mixed up.
import { NOTES } from "@/lib/story";

export function repeatUsers() {
  const by = new Map<string, { who: string; internal: boolean; notes: number; back: boolean }>();
  for (const n of NOTES) {
    if (n.part === "own" || n.who === "A tester") continue; // no handle on file: five of these are not one person coming back
    const x = by.get(n.who) ?? { who: n.who, internal: n.part === "builder", notes: 0, back: false };
    if (!n.dupe) x.notes += 1;
    x.back ||= Boolean(n.back);
    by.set(n.who, x);
  }
  return [...by.values()].filter((x) => x.notes > 1 || x.back).sort((a, b) => b.notes - a.notes || a.who.localeCompare(b.who));
}

const when = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });

// Each person's notes, oldest first, so "1, 2, 3" is the order they tested in.
function notesBy(who: string) {
  return NOTES.filter((n) => n.who === who).sort((a, b) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? "")));
}

export function CameBack() {
  const people = repeatUsers();
  const internal = people.filter((p) => p.internal).length;
  return (
    <section data-came-back aria-labelledby="back-heading" className="card candy-frame flex flex-col gap-3 text-left">
      <h2 id="back-heading" className="display text-2xl font-semibold">
        🔁 {people.length} repeat testers. They came back
      </h2>
      <p className="text-[15px] font-semibold">
        {internal} internal testers and {people.length - internal} outside testers used it again. Coming back is the best sign it is worth using.
      </p>
      <ul className="flex flex-col gap-2">
        {people.map((p) => (
          <li key={p.who} className="rounded-xl bg-white ring-1 ring-line">
            <details data-back-proof className="group">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 p-3">
                <span className="text-[16px] font-bold">
                  {p.who}
                  <span className="block text-[12px] font-semibold text-muted">{p.internal ? "Internal tester" : "Outside tester"}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="rounded-full bg-nice/15 px-2.5 py-1 text-[13px] font-bold text-nice-ink">{p.notes > 1 ? `${p.notes} rounds of testing` : "Came back"}</span>
                  <span aria-hidden className="text-[13px] font-bold text-muted group-open:rotate-180">▼</span>
                </span>
              </summary>
              <ol className="flex flex-col gap-2 border-t border-line p-3">
                {notesBy(p.who).map((n, i) => (
                  <li key={n.date + (n.time ?? "") + i} className="flex gap-3">
                    <span aria-label={`Round ${i + 1}`} className="grid size-8 shrink-0 place-items-center rounded-full bg-[#c8102e] text-[15px] font-bold text-white">{i + 1}</span>
                    <span className="text-[14px] leading-snug">
                      <b className="block text-[12px] font-semibold text-muted">{when(n.date)}{n.time ? ` ${n.time}` : ""}{n.back ? " · came back" : ""}</b>
                      {n.words ? <q className="font-semibold">{n.words}</q> : <span className="font-semibold">{n.summary}</span>}
                      <span className="mt-1 block text-nice-ink">
                        Changed{n.tag ? ` in ${n.tag}` : ""}: {n.fix}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
