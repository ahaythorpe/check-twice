// Ten languages: the proof (Bella. 17 Dec). Each message is from the test set and
// the verdict is worked out right here by the same rules that answer a text.
import { checkMessageRules } from "@/lib/brain";
import { EVAL_ITEMS } from "@/lib/evalscore";
import { REPO_URL } from "@/lib/learned";

export function LanguageProof() {
  const items = EVAL_ITEMS.filter((x) => (x as { world?: boolean }).world).map((x) => ({ text: x.text, verdict: checkMessageRules(x.text).verdict }));
  const caught = items.filter((x) => x.verdict === "NAUGHTY").length;
  return (
    <section id="languages" aria-labelledby="lang-heading" data-language-proof className="card flex flex-col gap-3">
      <h2 id="lang-heading" className="display text-2xl font-semibold">
        Ten languages. The proof
      </h2>
      <p className="text-[15px] leading-relaxed">
        <strong>
          {caught} of {items.length} scams in other languages are NAUGHTY.
        </strong>{" "}
        Japanese. Chinese. Korean. Russian. Spanish. French. German. Italian. Portuguese and Dutch. These are made up test scams. The Elf looks for the same tricks in each language&apos;s own words.
      </p>
      <ul className="flex flex-col gap-2">
        {items.map((x) => (
          <li key={x.text} className="flex items-start gap-3 rounded-xl bg-white p-3 ring-1 ring-line">
            <span className={`shrink-0 rounded px-2 py-0.5 text-[12px] font-extrabold text-white ${x.verdict === "NAUGHTY" ? "bg-naughty" : "bg-[#5b4a2c]"}`}>{x.verdict.replace("_", " ")}</span>
            <span className="min-w-0 text-[15px] leading-relaxed break-words">{x.text}</span>
          </li>
        ))}
      </ul>
      <p className="flex flex-wrap gap-x-4 text-[14px] font-semibold">
        <a href={`${REPO_URL}/blob/main/data/world-signs.json`} className="underline underline-offset-4">
          The words it looks for ↗
        </a>
        <a href={`${REPO_URL}/blob/main/tests/v3.16.8-language.test.ts`} className="underline underline-offset-4">
          The test ↗
        </a>
      </p>
    </section>
  );
}
