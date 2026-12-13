// Scores the rule layer on the labelled messages in data/eval.json. Used by
// `npm run eval` and by /trust, so the page can never show a different number
// from the one the script prints.
import evalSet from "../../data/eval.json";
import { checkMessageRules } from "./brain";

export interface EvalItem {
  id: number;
  label: "scam" | "real";
  text: string;
}
export interface Score {
  tp: number;
  fp: number;
  fn: number;
  tn: number;
  precision: number;
  recall: number;
  misses: { id: number; kind: "missed scam" | "false alarm"; verdict: string; text: string }[];
}

export const EVAL_ITEMS = evalSet.messages as EvalItem[];

export function score(positive: (verdict: string) => boolean, items: EvalItem[] = EVAL_ITEMS): Score {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  const misses: Score["misses"] = [];
  for (const m of items) {
    const verdict = checkMessageRules(m.text).verdict;
    const p = positive(verdict);
    if (m.label === "scam" && p) tp++;
    else if (m.label === "scam") {
      fn++;
      misses.push({ id: m.id, kind: "missed scam", verdict, text: m.text });
    } else if (p) {
      fp++;
      misses.push({ id: m.id, kind: "false alarm", verdict, text: m.text });
    } else tn++;
  }
  return { tp, fp, fn, tn, precision: tp / (tp + fp || 1), recall: tp / (tp + fn || 1), misses };
}

export function evalSummary(items: EvalItem[] = EVAL_ITEMS) {
  const scams = items.filter((m) => m.label === "scam").length;
  const caught = score((v) => v === "NAUGHTY", items);
  const flagged = score((v) => v !== "NICE", items);
  // "Correct" is the strict reading: a scam stamped NAUGHTY, a real message stamped NICE.
  return { total: items.length, scams, real: items.length - scams, caught, flagged, correct: caught.tp + flagged.tn, updated: evalSet.updated };
}

export const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
