// The guided first run: five steps a new visitor can be led through. Progress
// lives in this browser only (localStorage): no login, nothing sent anywhere.
export const GUIDE_KEY = "nn-guide-v1";

export const GUIDE_STEPS = [
  { key: "sample", label: "Try a sample scam" },
  { key: "stamp", label: "See the stamp" },
  { key: "why", label: "Read why" },
  { key: "text", label: "Text the Elf" },
  { key: "share", label: "Share with family" },
] as const;

export interface GuideState {
  step: number; // index of the next step; GUIDE_STEPS.length when finished
  dismissed: boolean;
}

export const FRESH: GuideState = { step: 0, dismissed: false };

// Anything odd in storage (old shape, hand-edited, corrupted) starts the tour again.
export function parseGuide(raw: string | null | undefined): GuideState {
  if (!raw) return FRESH;
  try {
    const v = JSON.parse(raw) as Partial<GuideState>;
    const step = Number.isInteger(v.step) && v.step! >= 0 && v.step! <= GUIDE_STEPS.length ? v.step! : 0;
    return { step, dismissed: v.dismissed === true };
  } catch {
    return FRESH;
  }
}

// Moving on never goes backwards: finishing step 1 twice does not undo step 3.
export const advance = (s: GuideState, doneIndex: number): GuideState => ({ ...s, step: Math.min(GUIDE_STEPS.length, Math.max(s.step, doneIndex + 1)) });

export const SHARE_TEXT = "Got a weird text? Don't click it. Text it to the Elf and it stamps it NAUGHTY or NICE in seconds. Free, no sign-up.";
