// Scores the rule layer on data/eval.json. Run: npm run eval
// "Caught" = NAUGHTY. "Flagged" = NAUGHTY or NOT SURE (the user is told to check).
import { evalSummary, pct } from "../src/lib/evalscore";

const s = evalSummary();
console.log(`Check Twice eval (rule layer): ${s.total} messages, ${s.scams} scam, ${s.real} real\n`);
for (const [name, r] of [
  ["Caught (NAUGHTY)", s.caught],
  ["Flagged (NAUGHTY or NOT SURE)", s.flagged],
] as const) {
  console.log(`${name}: precision ${pct(r.precision)}, recall ${pct(r.recall)}  (TP ${r.tp}, FP ${r.fp}, FN ${r.fn}, TN ${r.tn})`);
  for (const m of r.misses) console.log(`  ${m.kind} #${m.id} (${m.verdict}): ${m.text.slice(0, 70)}`);
  console.log();
}
console.log(`Eval: ${s.correct}/${s.total} correct (scam stamped NAUGHTY, real stamped NICE). Updated ${s.updated}.`);
console.log(s.byCountry.map((c) => `${c.country} ${c.correct}/${c.total}`).join(" · "));
