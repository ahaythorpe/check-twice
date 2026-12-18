// Notes that are on the record but not built yet. Shown on Progress and Feedback so nothing looks fixed that is not.
import { REPO_URL } from "@/lib/learned";
import { KIND, WAITING } from "@/lib/story";

export function WaitingNotes() {
  return (
    <>
    <section data-kind aria-labelledby="kind-heading" className="card candy-frame relative flex flex-col gap-3 text-left">
      {/* A happy Elf jumps about and says thank you (Bella. 18 Dec). */}
      <div aria-hidden className="thanks-elf">
        <p className="thanks-bubble">Thank you!</p>
        <img src="/art/chatgpt/postie-elf.png" alt="" width={72} height={72} className="thanks-jump" />
        <span className="gift">
          <i className="gift-star">✦</i>
          <i className="gift-lid" />
          <i className="gift-box" />
        </span>
      </div>
      <h3 id="kind-heading" className="display text-xl font-semibold">
        Kind words. No change asked
      </h3>
      {KIND.map((n) => (
        <figure key={n.who} className="rounded-xl bg-nice-ink/10 p-3 text-[15px] ring-1 ring-nice-ink/30">
          <blockquote className="display text-[17px] leading-snug">“{n.words}”</blockquote>
          <figcaption className="mt-1 text-[13px] font-bold">{n.who} · {n.date ?? "17 Dec"}{n.time ? ` · ${n.time}` : ""}</figcaption>
        </figure>
      ))}
    </section>
    {WAITING.length > 0 && (
    <section data-waiting aria-labelledby="waiting-heading" className="card flex flex-col gap-3 text-left">
      <h3 id="waiting-heading" className="display text-xl font-semibold">
        Received 17 Dec. Not built yet
      </h3>
      <ul className="flex flex-col gap-3">
        {WAITING.map((n) => (
          <li key={n.who} className="rounded-xl bg-white p-3 text-[15px] ring-1 ring-line">
            <p className="text-[13px] font-bold">
              {n.who} · {n.time} · {n.state}
            </p>
            <blockquote className="mt-1 leading-snug">“{n.words}”</blockquote>
          </li>
        ))}
      </ul>
      <a href={`${REPO_URL}/blob/main/docs/FEEDBACK.md`} className="text-[13px] font-semibold underline underline-offset-2">
        Every note in full on GitHub ↗
      </a>
    </section>
    )}
    </>
  );
}
