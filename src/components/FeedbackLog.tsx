// Feedback logs (Bella. 17 and 18 Dec). Under the form there are three folded sections that never mix:
// 1. what people sent through the form. 2. internal testers (other hackathon builders). 3. external
// testers (people outside the hackathon). Names and counts come from the notes so they always add up.
import { connection } from "next/server";
import { Drawer } from "@/components/Drawer";
import { publicNotes } from "@/lib/feedback-form";
import { KIND, NOTES } from "@/lib/story";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-AU", { day: "numeric", month: "short", timeZone: "Australia/Melbourne" });

const internal = [
  ...NOTES.filter((n) => n.part === "builder").map((n) => ({ who: n.who, date: n.date, said: n.words ?? n.summary ?? "", fix: n.fix, tag: n.tag })),
  ...KIND.map((n) => ({ who: n.who, date: "2026-12-17", said: n.words, fix: "Kind words. No change asked.", tag: "" })),
].sort((a, b) => b.date.localeCompare(a.date));
const external = NOTES.filter((n) => n.part === "outside")
  .map((n) => ({ who: n.who, date: n.date, said: n.words ?? n.summary ?? "", fix: n.fix, tag: n.tag }))
  .sort((a, b) => b.date.localeCompare(a.date));
const people = (list: { who: string }[]) => new Set(list.map((n) => n.who)).size;

function TesterLog({ list }: { list: typeof internal }) {
  return (
    <ol className="flex flex-col gap-2">
      {list.map((n, i) => (
        <li key={`${n.who}-${n.date}-${i}`} className="rounded-xl border border-line bg-white p-3 text-[15px] text-[#1a1a1a]">
          <p className="font-bold">
            {n.who} · <time dateTime={n.date}>{day(n.date)}</time>
            {n.tag ? ` · ${n.tag}` : ""}
          </p>
          {n.said && <p className="mt-1">“{n.said}”</p>}
          <p className="mt-1 text-[14px] text-nice-ink">Changed: {n.fix}</p>
        </li>
      ))}
    </ol>
  );
}

export async function FeedbackLog() {
  await connection(); // always live
  const notes = await publicNotes();
  return (
    <div data-feedback-log className="flex w-full max-w-xl flex-col gap-3">
      <Drawer name="form-logs" title={`📝 Feedback form logs (${notes.length})`}>
        <section aria-labelledby="log-heading" className="flex flex-col gap-3 text-left">
          <h2 id="log-heading" className="sr-only">
            Feedback form logs
          </h2>
          <p className="text-[14px]">Only what people sent through the form above.</p>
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
        </section>
      </Drawer>
      <Drawer name="internal-log" title={`🧑‍💻 Internal testers log (${internal.length} notes from ${people(internal)} people)`}>
        <section data-internal-log className="flex flex-col gap-2 text-left">
          <p className="text-[14px]">Other hackathon builders who tried it. They did not build it.</p>
          <TesterLog list={internal} />
        </section>
      </Drawer>
      <Drawer name="external-log" title={`🌍 External testers log (${external.length} notes from ${people(external)} people)`}>
        <section data-external-log className="flex flex-col gap-2 text-left">
          <p className="text-[14px]">People outside the hackathon. The only people we count as users.</p>
          <TesterLog list={external} />
        </section>
      </Drawer>
    </div>
  );
}
