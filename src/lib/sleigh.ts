// Sleigh Run (Bella. 18 Dec): the rules of the little game, with no screen in it so they can be tested.
// Santa's sleigh flies down a road with three lanes. Things come toward it. Real gifts give points.
// Scam traps stop the run for two seconds and show one red flag line. The lines are the same ones the
// checker uses (data/red-flags.json). The 3D scene in src/components/SleighRun3D.tsx only draws this.
import flags from "../../data/red-flags.json";

export const LANES = 3;
export const RUN_SECONDS = 45;
export const PAUSE_SECONDS = 2;
export const TRAVEL_SECONDS = 2.2; // how long a thing takes to come down the road to the sleigh
export const FAR_Z = 44; // how far down the road things appear (the scene uses this)
export const HIT_Z = -1.4; // where the sleigh is (the scene uses this)

export type Kind = "gift" | "parcel" | "toll" | "phone";
export type Trap = Exclude<Kind, "gift">;
export const TRAPS: Trap[] = ["parcel", "toll", "phone"];

// which official red flag each trap teaches
export const FLAG_FOR: Record<Trap, string> = { parcel: "R10", toll: "R3", phone: "R6" };
export const TRAP_NAME: Record<Trap, string> = { parcel: "Fake parcel fee", toll: "Fake toll fine", phone: "“Hi Mum, new number”" };

const rule = (id: string) => flags.rules.find((r) => r.id === id);
/** One red flag line for a trap. Taken from data/red-flags.json so the game says what the checker says. */
export function flagLine(kind: Trap): string {
  return rule(FLAG_FOR[kind])?.line ?? "Stop and check it another way first.";
}
export const flagLabel = (kind: Trap): string => rule(FLAG_FOR[kind])?.label ?? "Red flag";

/** Keep a lane number on the road: 0, 1 or 2. */
export function clampLane(n: number): number {
  return Math.max(0, Math.min(LANES - 1, Math.round(n)));
}

// A small seeded random so a run can be replayed in a test.
function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Spawn {
  at: number; // seconds into the run when it appears far down the road
  lane: number;
  kind: Kind;
}

/** What comes down the road. One thing about every 0.8 s. The last one still reaches the sleigh before the run ends. */
export function makePlan(seed = 1): Spawn[] {
  const next = random(seed);
  const plan: Spawn[] = [];
  let trapAt = 0;
  for (let at = 1; at <= RUN_SECONDS - TRAVEL_SECONDS - 0.2; at += 0.8) {
    const trap = next() < 0.45;
    plan.push({ at: Math.round(at * 10) / 10, lane: Math.floor(next() * LANES), kind: trap ? TRAPS[trapAt++ % TRAPS.length] : "gift" });
  }
  return plan;
}

export interface Thing {
  id: number;
  kind: Kind;
  lane: number;
  born: number;
}

export interface Run {
  t: number; // seconds of play. It does not run while paused
  lane: number;
  gifts: number; // gifts caught
  giftsMissed: number;
  dodged: number; // scam traps avoided
  hit: number; // scam traps hit
  pause: number; // seconds left of the red flag pause
  flag: string; // the red flag line while paused
  flagTitle: string;
  things: Thing[];
  next: number;
  plan: Spawn[];
  done: boolean;
}

export type Happened = { type: "gift" | "miss" | "dodge" | "hit"; thing: Thing; flag?: string };

export function newRun(seed = 1): Run {
  return { t: 0, lane: 1, gifts: 0, giftsMissed: 0, dodged: 0, hit: 0, pause: 0, flag: "", flagTitle: "", things: [], next: 0, plan: makePlan(seed), done: false };
}

/** Steer one lane left (-1) or right (+1), never off the road. */
export function steer(run: Run, dir: number): number {
  run.lane = clampLane(run.lane + Math.sign(dir));
  return run.lane;
}

/** Where a thing is on its way: 0 far away, 1 at the sleigh. */
export const progress = (run: Run, thing: Thing) => (run.t - thing.born) / TRAVEL_SECONDS;

/** Move the game on by dt seconds. Returns what happened. A trap hit pauses the whole run for two seconds. */
export function step(run: Run, dt: number): Happened[] {
  const out: Happened[] = [];
  if (run.done) return out;
  if (run.pause > 0) {
    run.pause = Math.max(0, run.pause - dt);
    if (run.pause === 0) {
      run.flag = "";
      run.flagTitle = "";
    }
    return out;
  }
  run.t = Math.min(RUN_SECONDS, run.t + dt);
  while (run.next < run.plan.length && run.plan[run.next].at <= run.t) {
    const s = run.plan[run.next++];
    run.things.push({ id: run.next, kind: s.kind, lane: s.lane, born: s.at });
  }
  const here: Thing[] = [];
  for (const thing of run.things) {
    if (progress(run, thing) < 1) {
      here.push(thing);
      continue;
    }
    const caught = thing.lane === run.lane;
    if (thing.kind === "gift") {
      if (caught) run.gifts++;
      else run.giftsMissed++;
      out.push({ type: caught ? "gift" : "miss", thing });
    } else if (caught) {
      run.hit++;
      run.pause = PAUSE_SECONDS;
      run.flag = flagLine(thing.kind);
      run.flagTitle = flagLabel(thing.kind);
      out.push({ type: "hit", thing, flag: run.flag });
    } else {
      run.dodged++;
      out.push({ type: "dodge", thing });
    }
  }
  run.things = here;
  if (run.t >= RUN_SECONDS && run.things.length === 0 && run.next >= run.plan.length) run.done = true;
  return out;
}

export const scoreCard = (run: Pick<Run, "gifts" | "dodged">) => `Gifts saved ${run.gifts} · Scams dodged ${run.dodged}`;
