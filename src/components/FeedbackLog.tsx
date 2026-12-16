// Feedback form logs (Bella. 17 Dec): the notes people sent, shown under the form.
import { connection } from "next/server";
import { publicNotes } from "@/lib/feedback-form";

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
                {n.score} out of 5 · {n.name ?? "Anonymous"} · <time dateTime={n.at}>{day(n.at)}</time>
              </p>
              <p className="mt-1 whitespace-pre-wrap break-words">{n.note}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-[15px]">No notes to show yet.</p>
      )}
    </section>
  );
}
