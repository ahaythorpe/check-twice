// The people outside the hackathon, counted, and who came back (Bella. 20 Dec: "count these up and make clear the repeat customers").
// Counted from the notes themselves. A note from two people counts for both.
import { NOTES } from "@/lib/story";
import { OUTSIDE_TESTERS } from "./TesterBrag";

export function outsideUsers() {
  const outside = NOTES.filter((n) => n.part === "outside");
  const people = OUTSIDE_TESTERS.map((name) => {
    const mine = outside.filter((n) => n.who.split(/ and /).includes(name));
    const rounds = mine.filter((n) => !n.dupe).length;
    const back = rounds > 1 || mine.some((n) => n.back);
    return { name, rounds, back };
  });
  return { people, notes: outside.filter((n) => !n.dupe).length, back: people.filter((p) => p.back).length };
}

export function OutsideUsers() {
  const o = outsideUsers();
  return (
    <div data-outside-users className="mt-2 flex flex-col gap-2 rounded-2xl bg-[#fbefc9] p-3 text-ink ring-2 ring-[#d9c08a]">
      <p className="display text-[1.15rem] leading-tight font-bold">
        {o.people.length} outside users. {o.notes} notes. <span className="text-[#1f5a37]">{o.back} came back.</span>
      </p>
      <ul className="flex flex-wrap gap-2">
        {o.people.map((p) => (
          <li key={p.name} data-outside-person={p.name} className={`rounded-full px-3 py-1.5 text-[14px] font-bold ring-2 ${p.back ? "bg-[#d8ecd3] ring-[#1f7a43]" : "bg-white ring-[#c9bfa8]"}`}>
            {p.name} · {p.rounds} {p.rounds === 1 ? "round" : "rounds"}
            {p.back && <span className="ml-1.5 text-[#1f5a37]">↩ Came back</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
