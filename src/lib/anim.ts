// v3.7.0 Elf Alive: small motion helpers shared by the 3D Elf. the catch and
// the scene. No library: a damped spring. easing curves. a blink timer and the
// catch timeline. All of it is plain maths so it is tested without a browser.

/** A damped spring that follows a target. Frame rate independent: pass the real dt in seconds. */
export type Spring = { x: number; v: number };

export function spring(s: Spring, target: number, dt: number, stiffness = 120, damping = 14): Spring {
  // Semi-implicit Euler in small steps so a long frame never explodes.
  let { x, v } = s;
  let left = Math.min(dt, 0.1);
  while (left > 0) {
    const h = Math.min(left, 1 / 120);
    v += (stiffness * (target - x) - damping * v) * h;
    x += v * h;
    left -= h;
  }
  s.x = x;
  s.v = v;
  return s;
}

export const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Slow in and slow out. */
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Fast out then settles. */
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** Goes past the end and comes back. like a hand drawn overshoot. */
export const easeOutBack = (t: number, k = 1.70158) => 1 + (k + 1) * Math.pow(t - 1, 3) + k * Math.pow(t - 1, 2);

/** Where t sits inside [a. b] as 0 to 1. */
export const segment = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

/**
 * The stamp. in the timing of a hand animated character: anticipation (crouch).
 * the hop with a stretch. the slam with a squash. then a small settle.
 * t is seconds since the stamp started. Returns body lift. squash (1 is none) and arm angle.
 */
export const STAMP_S = 1.1;
export function stampPose(t: number): { lift: number; squash: number; arm: number; impact: boolean } {
  if (t <= 0 || t >= STAMP_S) return { lift: 0, squash: 1, arm: 0, impact: false };
  const crouch = segment(t, 0, 0.16);
  const rise = segment(t, 0.16, 0.42);
  const fall = segment(t, 0.42, 0.56);
  const settle = segment(t, 0.56, STAMP_S);
  if (t < 0.16) return { lift: -0.06 * easeOut(crouch), squash: 1 - 0.1 * easeOut(crouch), arm: -0.3 * crouch, impact: false };
  if (t < 0.42) return { lift: 0.42 * easeOut(rise) - 0.06 * (1 - rise), squash: 1 + 0.08 * Math.sin(rise * Math.PI), arm: lerp(-0.3, -1.7, easeOut(rise)), impact: false };
  if (t < 0.56) return { lift: 0.42 * (1 - fall * fall), squash: 1 + 0.04 * (1 - fall), arm: lerp(-1.7, 0.25, fall * fall), impact: fall >= 1 };
  // landed: squash then wobble back to rest
  const wob = Math.exp(-6 * settle) * Math.cos(settle * 14);
  return { lift: 0, squash: 1 - 0.13 * wob, arm: 0.25 * (1 - easeOut(settle)), impact: settle < 0.05 };
}

/** The throw for the catch: wind up back. whip forward. follow through past the target. settle. */
export const THROW_S = 0.9;
export function throwPose(t: number): { arm: number; lean: number } {
  if (t <= 0 || t >= THROW_S) return { arm: 0, lean: 0 };
  if (t < 0.32) {
    const a = easeInOut(segment(t, 0, 0.32));
    return { arm: lerp(0, 2.3, a), lean: lerp(0, -0.12, a) };
  }
  if (t < 0.44) {
    const a = segment(t, 0.32, 0.44);
    return { arm: lerp(2.3, -1.2, a * a), lean: lerp(-0.12, 0.16, a) };
  }
  const a = easeOut(segment(t, 0.44, THROW_S));
  return { arm: lerp(-1.2, 0, a), lean: lerp(0.16, 0, a) };
}

/** Blinks at uneven gaps like a person. sometimes twice. rnd is injectable for tests. */
export function nextBlinkGap(rnd: () => number = Math.random): number {
  return 2.2 + rnd() * 3.4;
}
export const BLINK_S = 0.16;
/** How shut the eyes are (0 open. 1 shut) t seconds into a blink: fast close. slower open. */
export function blinkShut(t: number): number {
  if (t < 0 || t > BLINK_S) return 0;
  return t < 0.06 ? t / 0.06 : 1 - (t - 0.06) / (BLINK_S - 0.06);
}

/**
 * The catch in milliseconds from when the last step is ticked. CSS and the 3D
 * Elf both read these so the net. the throw and the stamp line up.
 */
export const CATCH = {
  dodge: 0,
  windUp: 700,
  release: 1020,
  netLand: 1500,
  stamp: 1820,
  shake: 1860,
  confetti: 1860,
  end: 2700,
} as const;
