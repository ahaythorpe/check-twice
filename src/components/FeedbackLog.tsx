// Feedback form logs (Bella. 17 Dec): the notes people sent, shown under the form.
import { connection } from "next/server";
import { publicNotes } from "@/lib/feedback-form";
import { KIND, NOTES } from "@/lib/story";

// Testers by name. Outside people and internal testers (other hackathon builders. who tried it
// and did not build it) stay apart. The internal list is counted from the notes so it always adds up.
const OUTSIDE = ["Shane", "Delia", "Ragen", "Shri"];
const INTERNAL = [...NOTES.filter((n) => n.part === "builder"), ...KIND].reduce((all, n) => all.set(n.who, (all.get(n.who) ?? 0) + 1), new Map<string, number>());
const INTERNAL_NOTES = [...INTERNAL.values()].reduce((a, b) => a + b, 0);
const TESTERS = [
  ["Outside testers", OUTSIDE],
  [`Internal testers: ${INTERNAL_NOTES} notes from ${INTERNAL.size} people`, [...INTERNAL].sort(([a], [b]) => a.localeCompare(b)).map(([who, n]) => (n > 1 ? `${who} ×${n}` : who))],
] as const;

const day = (iso: string) => new Date(iso).toLocaleDateString("en-AU", { day: "numeric", month: "short", timeZone: "Australia/Melbourne" });

export async function FeedbackLog() {
  await connection(); // always live
  const notes = await publicNotes();
  return (
    <section data-feedback-log aria-labelledby="log-heading" className="card flex w-full max-w-xl flex-col gap-3 p-5 text-left">
      <h2 id="log-heading" className="display text-xl font-bold">
        Feedback form logs
      </h2>
      {notes.length ? (
        <ol className="flex flex-col gap-3">
          {notes.map((n) => (
            <li key={n.at} className="rounded-xl border border-line bg-white p-3 text-[15px] text-[#1a1a1a]">
              <p className="font-bold">
                {n.score} out of 5 · {n.name ? `${n.name} · ` : ""}<time dateTime={n.at}>{day(n.at)}</time>
              </p>
              <p className="mt-1 whitespace-pre-wrap break-words">{n.note}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-[15px]">No notes to show yet.</p>
      )}
      {TESTERS.map(([title, names]) => (
        <div key={title} className="flex flex-col gap-2">
          <h3 className="text-[16px] font-bold">{title}</h3>
          <ul className="flex flex-wrap gap-2">
            {names.map((name) => (
              <li key={name} className="chip border-ink bg-gold/30 text-[14px] font-bold">
                {name}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
