// Scores the rule layer on data/eval.json. Run: npm run eval
// "Caught" = NAUGHTY. "Flagged" = NAUGHTY or NOT SURE (the user is told to check).
import { readFileSync } from "node:fs";
import { checkMessageRules } from "../src/lib/brain";

interface Item { id: number; label: "scam" | "real"; text: string }
const { messages } = JSON.parse(readFileSync(new URL("../data/eval.json", import.meta.url), "utf8")) as { messages: Item[] };

function score(positive: (v: string) => boolean) {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  const misses: string[] = [];
  for (const m of messages) {
    const v = checkMessageRules(m.text).verdict;
    const p = positive(v);
    if (m.label === "scam" && p) tp++;
    else if (m.label === "scam") { fn++; misses.push(`  missed scam #${m.id} (${v}): ${m.text.slice(0, 70)}`); }
    else if (p) { fp++; misses.push(`  false alarm #${m.id} (${v}): ${m.text.slice(0, 70)}`); }
    else tn++;
  }
  const precision = tp / (tp + fp || 1);
  const recall = tp / (tp + fn || 1);
  return { tp, fp, fn, tn, precision, recall, misses };
}

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const scams = messages.filter((m) => m.label === "scam").length;
console.log(`Check Twice eval (rule layer): ${messages.length} messages, ${scams} scam, ${messages.length - scams} real\n`);
for (const [name, fn] of [
  ["Caught (NAUGHTY)", (v: string) => v === "NAUGHTY"],
  ["Flagged (NAUGHTY or NOT SURE)", (v: string) => v !== "NICE"],
] as const) {
  const s = score(fn);
  console.log(`${name}: precision ${pct(s.precision)}, recall ${pct(s.recall)}  (TP ${s.tp}, FP ${s.fp}, FN ${s.fn}, TN ${s.tn})`);
  for (const line of s.misses) console.log(line);
  console.log();
}
