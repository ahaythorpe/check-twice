// The newest notes, newer than the videos (Bella. 20 Dec: more keep arriving and the videos cannot be made again each time).
// One small file holds them: data/latest-notes.json. Add a line there and the Progress page shows it.
import latest from "../../data/latest-notes.json";

type Fresh = { who: string; date: string; words: string; fix: string };

export function NewestNotes() {
  const notes = latest.notes as Fresh[];
  return (
    <section data-newest-notes aria-labelledby="newest-heading" className="card candy-frame flex flex-col gap-2">
      <h3 id="newest-heading" className="display text-xl font-semibold">
        Newest notes. And counting.
      </h3>
      <p className="text-[15px] leading-snug">
        The videos show the notes up to the day they were made. More keep arriving, so the newest are listed here first.{" "}
        <b data-newest-count>{notes.length ? `${notes.length} newer ${notes.length === 1 ? "note" : "notes"} since the videos.` : "Nothing newer than the videos yet."}</b>
      </p>
      {notes.length > 0 && (
        <ul className="grid gap-2">
          {notes.map((n) => (
            <li key={`${n.who}-${n.date}-${n.words.slice(0, 20)}`} className="rounded-xl bg-white p-3 ring-1 ring-line">
              <p className="text-[15px] font-bold">
                {n.who} <span className="font-semibold text-muted">{n.date}</span>
              </p>
              <p className="text-[15px] leading-snug">&ldquo;{n.words}&rdquo;</p>
              <p className="text-[14px] leading-snug text-muted">What changed: {n.fix}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
