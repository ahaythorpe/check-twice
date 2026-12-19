// Ask the Elf from the web. The server answers first. If it is busy. resting or
// out of reach the same rules run right here in the browser so nobody is ever
// turned away (v3.18.0. Bella saw "Even the reindeer rest after 30 checks").
import { checkMessageRules, type CheckContext, type CheckResult } from "./brain";
import { isCountry } from "./country";

type Ask = { text?: string; image?: string; last?: CheckContext["last"]; country?: unknown; hint?: unknown };
export type Answer = CheckResult & { scanned_text?: string };

// If the server hangs (cold start, an outage) the page must not wait forever with
// the typing dots showing (found 19 Dec). Text falls back to the rules in the
// browser. A picture needs the server, so it gets longer and then the canned line.
export const TEXT_WAIT_MS = 9000;
export const IMAGE_WAIT_MS = 20000;

export async function askBrain(ask: Ask): Promise<Answer> {
  let problem = "My magnifying glass fogged up. Send it again?";
  try {
    const res = await fetch("/api/brain", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(ask), signal: AbortSignal.timeout(ask.text ? TEXT_WAIT_MS : IMAGE_WAIT_MS) });
    const data = (await res.json()) as Answer & { error?: string };
    if (res.ok) return data;
    if (data.error) problem = data.error;
    if (res.status >= 400 && res.status < 500 && res.status !== 429) throw new Error(problem); // the message itself is the problem
  } catch (e) {
    if (!ask.text && e instanceof Error && e.message === problem) throw e;
  }
  if (!ask.text) throw new Error(problem); // a picture can only be read by the server
  return checkMessageRules(ask.text, { ...(ask.last ? { last: ask.last } : {}), ...(isCountry(ask.country) ? { country: ask.country } : {}), ...(isCountry(ask.hint) ? { hint: ask.hint } : {}) });
}
