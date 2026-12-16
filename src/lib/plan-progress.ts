// One list (v3.16.4). The Plan Elf and the Stop it list used to keep two counts
// that could disagree ("4 of 4" above "0 of 6"). Now both read and write this
// one. It lives in this tab only (sessionStorage) and is keyed by the check.
import { useSyncExternalStore } from "react";
import type { StopStep } from "./stopit";

// Which item on the Stop it list each Elf step ticks. The bank and the freeze both belong to "Already paid".
export const TICKS: Record<string, StopStep["key"]> = { dont: "dont", close: "dont", block: "block", report: "report", real: "real", bank: "paid", freeze: "paid", warn: "warn" };
const PAID_PARTS = ["bank", "freeze"];

const NONE: ReadonlySet<string> = new Set();
const lists = new Map<string, ReadonlySet<string>>();
const hear = new Set<() => void>();

// A short stable id for a check: the same reply is the same list.
export function planId(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function read(id: string): ReadonlySet<string> {
  const have = lists.get(id);
  if (have) return have;
  let saved: ReadonlySet<string> = NONE;
  try {
    const raw = JSON.parse(sessionStorage.getItem(`nn-plan-${id}`) ?? "[]") as unknown;
    if (Array.isArray(raw)) saved = new Set(raw.filter((x): x is string => typeof x === "string" && (x in TICKS || x === "paid")));
  } catch {
    // private mode or odd data: start fresh
  }
  lists.set(id, saved);
  return saved;
}
function write(id: string, next: ReadonlySet<string>) {
  lists.set(id, next);
  try {
    sessionStorage.setItem(`nn-plan-${id}`, JSON.stringify([...next]));
  } catch {
    // it still works. it is just not kept
  }
  hear.forEach((f) => f());
}

// Pure: the list after one thing is ticked or unticked. `key` is an Elf step or a Stop it item.
export function tick(done: ReadonlySet<string>, key: string, on = true): ReadonlySet<string> {
  const next = new Set(done);
  if (key === "paid" || PAID_PARTS.includes(key)) {
    if (!on) for (const k of ["paid", ...PAID_PARTS]) next.delete(k);
    else {
      next.add(key);
      if (PAID_PARTS.every((k) => next.has(k))) next.add("paid");
    }
    return next;
  }
  const item = TICKS[key] ?? key;
  if (on) next.add(item);
  else next.delete(item);
  return next;
}
export const isTicked = (done: ReadonlySet<string>, key: string) => done.has(key) || done.has(TICKS[key] ?? key);

// A fresh check starts a fresh list. even for the same message.
export const startFresh = (id: string) => write(id, new Set());

export function usePlanProgress(id: string) {
  const done = useSyncExternalStore(
    (f) => {
      hear.add(f);
      return () => hear.delete(f);
    },
    () => read(id),
    () => NONE,
  );
  return { done, set: (key: string, on = true) => write(id, tick(read(id), key, on)), clear: () => write(id, new Set()) };
}
