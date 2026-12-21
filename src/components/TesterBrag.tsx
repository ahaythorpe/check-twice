// The people who tested it. counted from the notes themselves. Internal testers (other hackathon
// builders) and outside testers are shown apart and then together.
import { KIND, NOTES } from "@/lib/story";
import { YOUTUBE_URL } from "@/lib/links";
import { repeatUsers } from "./CameBack";

export const OUTSIDE_TESTERS = ["Shane", "Delia", "Ragen", "Shri"];
export function testerCounts() {
  const internal = new Set([...NOTES.filter((n) => n.part === "builder").map((n) => n.who), ...KIND.map((k) => k.who)]).size;
  const outside = OUTSIDE_TESTERS.length;
  const notes = NOTES.filter((n) => n.part !== "own").length + KIND.length;
  // The people who came back, split the same way the testers above are, so the two never get mixed up.
  const back = repeatUsers();
  const repeatInternal = back.filter((p) => p.internal).length;
  return { internal, outside, total: internal + outside, notes, repeat: back.length, repeatInternal, repeatOutside: back.length - repeatInternal };
}

export function TesterBrag() {
  const c = testerCounts();
  const stat = [
    [c.total, "testers in all", ""],
    [c.internal, "internal testers", ""],
    [c.outside, "outside testers", ""],
    [c.repeat, "came back", `${c.repeatInternal} internal · ${c.repeatOutside} outside`],
  ] as const;
  return (
    <div data-tester-brag className="card flex flex-col gap-2 ring-4 ring-gold">
      <p className="display text-xl font-semibold">{c.total} people tested it. {c.notes} notes. Every one answered.</p>
      <p data-people-notes className="text-[14px] leading-snug">These boxes count people. Some people sent more than one note so there are more notes than people.</p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stat.map(([n, label, note]) => (
          <li key={label} className="rounded-xl bg-white p-2.5 text-center ring-1 ring-line">
            <b className="display block text-3xl">{n}</b>
            <span className="text-[13px] font-semibold">{label}</span>
            {note && <span className="mt-0.5 block text-[11px] font-semibold text-muted">{note}</span>}
          </li>
        ))}
      </ul>
      {YOUTUBE_URL && (
        <a href={YOUTUBE_URL} data-youtube target="_blank" rel="noopener noreferrer" className="btn btn-check w-full text-[16px] no-underline">
          ▶ Watch on YouTube ↗
        </a>
      )}
    </div>
  );
}
