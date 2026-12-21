// What happens when a real person texts us: check the message, remember it, reply.
import { CHECKED_BY } from "./agent-trace";
import { MESSAGE_MAX } from "./limits";
import { checkMessage } from "./brain";
import { hashSender } from "./hash";
import { redactForPublic } from "./redact";
import { crowdLine, recordCheck } from "./crowd";
import { addTurn, getLast, getPrefs, isFirstContact, setLast, setPrefs, saveResult } from "./store";
import { phoneCountry } from "./country";
import { fetchInboundImage, sendText, showWorking, type Inbound, type InboundImage, type Service } from "./linq";
import { readImage } from "./ocr";
import { elfPlan, isVerdict, isVerdictPart, readMs, sections } from "./elf-replies";
import type { Villain } from "./villains";
import { HOUR, rateLimit, SENDER_LIMIT } from "./ratelimit";
import { catchUpUsers, trackLinqUser } from "./track";

export const SLOW_DOWN = "Whoa that is a lot of checks for one sleigh. Give me a little while and send it again. If something looks urgent do not tap anything and call the company using their official app.";

// Sent when anything at all goes wrong, so nobody is left waiting. PRD Update 3, "Error" line.
export const FOGGED = "My magnifying glass fogged up. Send it again?";

export type Sender = (chatId: string, text: string, idempotencyKey: string, service?: Service, mediaUrl?: string | string[]) => Promise<{ ok: boolean; status: number }>;

// Bella's wax seals, sent as a second message after each text verdict. Never
// after the first reply of a chat (Linq allows no links or media there) and
// never with a follow-up like STOP IT. Needs the live site address to point at.
const SEAL_FILE = { NAUGHTY: "seal-naughty.png", NICE: "seal-nice.png", NOT_SURE: "seal-not-sure.png" } as const;
// The live site, for the seal picture and report links. Undefined in local dev.
export function siteUrl(): string | undefined {
  // Vercel sets the first; the second covers production if that variable is ever missing.
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? (process.env.VERCEL_ENV === "production" ? "check-twice.vercel.app" : undefined);
  return host ? `https://${host}` : undefined;
}
export function sealUrl(verdict: keyof typeof SEAL_FILE): string | undefined {
  const site = siteUrl();
  return site ? `${site}/art/chat/${SEAL_FILE[verdict]}` : undefined;
}
// The link carries the theme for the person's country so the page opens with the same look (v3.5.5).
const LINK_THEME: Record<string, string> = { AU: "au", US: "us", UK: "uk", OTHER: "world" };
export const reportLine = (site: string, id: string, country?: string) => `📜 Your full report with one-tap buttons: ${site}/r/${id}${country && LINK_THEME[country] ? `?theme=${LINK_THEME[country]}` : ""}`;
// The caught villain's sticker follows the seal, when that villain has one drawn.
export function stickerUrl(villain?: Villain): string | undefined {
  const site = siteUrl();
  return site && villain?.sticker ? `${site}/art/sticker/${villain.sticker}` : undefined;
}

// No link: this can be the first reply in a chat.
// A picture the Elf could not read (or a file that is not a picture). Plain words: no commas and no dashes.
export const PICTURE_ONLY = "That picture was foggier than a snow globe. Press and hold the message. Tap Copy. Paste the words here and I will check them twice.";
// Sent only when the reading is slow so nobody stares at a silent chat.
export const HOLDING = "Got your picture. I am reading it with my best magnifying glass.";
export const HOLD_AFTER_MS = 3000; // say "reading it" if the words are not out by now
export const READ_CAP_MS = 8500; // download plus reading. Leaves time to send the verdict inside 15 s

// Download the picture from Linq and read the words in it. Never throws.
export type Reader = (image: InboundImage) => Promise<string | undefined>;
export const readInboundImage: Reader = async (image) => {
  const started = Date.now();
  const bytes = await fetchInboundImage(image);
  if (!bytes) return undefined;
  return readImage(bytes, image.mime, READ_CAP_MS - (Date.now() - started));
};

// The gap between two short messages: long enough to read the one before. At most 3.6 s so a whole answer still lands inside 15 s.
const pause = (before: string) => new Promise((done) => setTimeout(done, process.env.NODE_ENV === "test" ? 0 : readMs(before, 3600)));

type Check = typeof checkMessage;
type Signal = (chatId: string, service?: Service) => Promise<void>;

// Never throws. If the check or the store fails, the texter still gets one short
// reply asking them to send it again (no message text is logged).
export async function handleInbound(msg: Inbound, send: Sender = sendText, check: Check = checkMessage, signal: Signal = showWorking, read: Reader = readInboundImage) {
  try {
    return await inspect(msg, send, check, signal, read);
  } catch {
    let sent = { ok: false, status: 0 };
    try {
      sent = await send(msg.chatId, FOGGED, `fogged-${msg.eventId}`, msg.service);
    } catch {
      // even the fallback could not be sent: logged below
    }
    console.log(JSON.stringify({ route: "linq", error: "handler_failed", fallback_sent: sent.ok }));
    return { failed: true as const, sent };
  }
}

export const NEW_HERE = "New here? Text START and I will show you how I work.";
export const ASK_COUNTRY = "🌏 Not in Australia? Reply US or UK and I'll point you to the right place to report.";

async function inspect(msg: Inbound, send: Sender, check: Check, signal: Signal, read: Reader) {
  const started = Date.now();
  const hint = phoneCountry(msg.sender); // two letters (AU, US or UK) from the prefix, nothing more
  const who = hashSender(msg.sender); // raw number goes no further than this line
  const limit = await rateLimit(`sender:${who}`, SENDER_LIMIT, HOUR);
  if (!limit.ok) {
    // Say "slow down" once per window, then stay quiet so we never spam anyone.
    const warned = await rateLimit(`warned:${who}`, 1, limit.retryAfterS * 1000);
    if (warned.ok) await send(msg.chatId, SLOW_DOWN, `slow-${msg.eventId}`, msg.service).catch(() => undefined);
    console.log(JSON.stringify({ route: "linq", who, rate_limited: true }));
    return { who, limited: true as const };
  }

  // The shape of what arrived: part types and mime types only. Never the words, the link or the number.
  if (msg.media) console.log(JSON.stringify({ route: "linq", who, parts: msg.shape ?? [], images: msg.images?.length ?? 0 }));

  // A screenshot with no words typed: read the words in the picture, then check
  // them like any other message. If the reading is slow a short holding reply
  // goes first. If it fails the person is told how to paste the words instead.
  let fromPicture = false;
  if (!msg.text.trim() && msg.images?.length) {
    void signal(msg.chatId, msg.service).catch(() => undefined);
    const reading = read(msg.images[0]).catch(() => undefined);
    const cap = new Promise<undefined>((done) => setTimeout(() => done(undefined), READ_CAP_MS));
    const SLOW = Symbol("slow");
    const first = await Promise.race([reading, new Promise<typeof SLOW>((done) => setTimeout(() => done(SLOW), HOLD_AFTER_MS))]);
    let held = false;
    if (first === SLOW) held = await send(msg.chatId, HOLDING, `hold-${msg.eventId}`, msg.service).then((r) => r.ok).catch(() => false);
    const words = first === SLOW ? await Promise.race([reading, cap]) : first;
    console.log(JSON.stringify({ route: "linq", who, picture_read: Boolean(words), held, read_ms: Date.now() - started }));
    if (words) {
      msg = { ...msg, text: words };
      fromPicture = true;
    }
  }

  // Still no words (a picture that could not be read, or a file): say so kindly instead of staying silent.
  if (!msg.text.trim()) {
    const sent = await send(msg.chatId, PICTURE_ONLY, `picture-${msg.eventId}`, msg.service).catch(() => ({ ok: false, status: 0 }));
    await addTurn({ at: new Date(started).toISOString(), direction: "in", text: "[picture]" });
    await addTurn({ at: new Date().toISOString(), direction: "out", text: PICTURE_ONLY, latency_ms: Date.now() - started });
    console.log(JSON.stringify({ route: "linq", who, picture_only: true, sent: sent.ok }));
    return { who, picture: true as const, sent };
  }

  // Read receipt and typing bubble go out at once, while the check runs.
  const working = signal(msg.chatId, msg.service).catch(() => undefined);
  const last = await getLast(who);
  const noLinks = await isFirstContact(who); // Linq: no links or domains in a first message
  const prefs = await getPrefs(who);
  const result = await check(msg.text.slice(0, MESSAGE_MAX), { mode: msg.isGroup ? "family" : "solo", last, noLinks, country: prefs.country, hint });
  if (result.command === "COUNTRY" && result.country) await setPrefs(who, { ...prefs, country: result.country });

  await addTurn({ at: new Date(started).toISOString(), direction: "in", text: fromPicture ? "[picture]" : redactForPublic(msg.text).slice(0, 500), verdict: result.command ? undefined : result.verdict });
  // A DEMO is a verdict on a demo scam: it gets the seal, Santa's pick and working
  // follow-ups, but it is never counted as a real scam and gets no report page.
  // KNOWN / UNKNOWN answer "Do you know who sent this?": the verdict is stamped again, with its seal.
  const verdict = isVerdict(result);
  const plan = elfPlan(result);
  if (verdict) await setLast(who, { verdict: result.verdict, scam_type: result.scam_type, brand: result.brand, signs: result.signs, country: result.country, unread: result.unread });

  // Crowd signal: if other people sent this same scam today, say so. Counting
  // must never cost the reply, so any problem just means no extra line.
  if (!result.command && result.verdict !== "NICE") {
    const crowd = await recordCheck(who, msg.text, result).catch(() => undefined);
    const line = crowd && crowdLine(crowd.people, crowd.fp);
    if (line) result.reply = `${result.reply}\n${line}`;
  }

  // A NOT SURE that the answer UNKNOWN turns NAUGHTY is a catch too. It was never counted (Bella. 17 Dec: "that was wrong number").
  // No message text is kept from the earlier check so no amount is added.
  if (result.command && last?.verdict === "NOT_SURE" && result.verdict === "NAUGHTY") await recordCheck(who, "", result).catch(() => undefined);

  // Someone who sends a message without texting START first still gets it checked. plus one line on how to begin. No link in it: this is a first reply.
  if (noLinks && !result.command) result.reply = `${result.reply}\n\n${NEW_HERE}`;

  // The official pages behind the warning signs (Bella. 17 Dec). Never in a first reply: Linq allows no link there.
  if (verdict && !result.command && !noLinks && result.verdict !== "NICE") {
    const pages = [...new Map(result.flags.filter((f) => f.url?.startsWith("https://")).map((f) => [f.url, `${f.source} ${f.url}`])).values()].slice(0, 3);
    if (pages.length) result.reply = `${result.reply}\n\nSee for yourself:\n${pages.join("\n")}`;
  }
  if (verdict && !result.command) result.reply = `${result.reply}\n\n${CHECKED_BY}`; // the five Elf agents. in one short last line (v3.16.3)

  await working; // capped at 2 s; the reply itself clears the typing bubble
  let sent = { ok: false, status: 0 };
  try {
    // What to send and in what order comes from the shared Elf brain (elf-replies.ts).
    // This channel only adds its own rules: full links and no media in a first reply.
    const site = siteUrl();
    // The clean picture: the chat GIFs have rough edges in iMessage (Bella. 16 Dec).
    const seal = !noLinks && plan.seal ? sealUrl(result.verdict) : undefined;
    const sticker = seal && plan.sticker ? `${site}${plan.sticker.src}` : undefined;
    const art = seal && sticker ? [seal, sticker] : seal;
    // Bit by bit: the verdict carries the seal, then each section follows as its own short message.
    const parts = plan.seal ? sections(result.reply) : [result.reply];
    const main = Math.max(0, parts.findIndex(isVerdictPart));
    for (const [i, part] of parts.entries()) {
      if (i > 0) await pause(parts[i - 1]);
      const r = await send(msg.chatId, part, i === main ? `reply-${msg.eventId}` : `part${i}-${msg.eventId}`, msg.service, i === main ? art : undefined).catch(() => ({ ok: false, status: 0 }));
      if (i === main) sent = r;
      if (i === main && !r.ok) break; // the answer did not go out: nothing should follow it
    }
    if (sent.ok && plan.santa && parts.length > 1) await pause(parts[parts.length - 1]);
  } catch {
    // network error or timeout: logged below, never with the message text
  }
  const latency_ms = Date.now() - started;
  // Santa's pick follows as its own message: the recommended next step and the
  // numbered options. The verdict above is the answer; if this one fails it is
  // logged, never retried, and the person can still reply STOP IT.
  let santaSent = false;
  let santa = plan.santa;
  if (sent.ok && santa && verdict) {
    // After the first reply of a chat (which may carry no link), add the link to
    // the full report page. Saving it must never cost the message.
    const site = siteUrl();
    if (!noLinks && site && !result.command) {
      const id = await saveResult(msg.text.slice(0, MESSAGE_MAX), result).catch(() => undefined);
      if (id) santa = `${santa}\n${reportLine(site, id, result.country)}`;
    }
    // Nothing told us where they are: ask once, then never again.
    if (result.ask_country && !prefs.asked && !result.command) {
      santa = `${santa}\n${ASK_COUNTRY}`;
      await setPrefs(who, { ...prefs, asked: true }).catch(() => undefined);
    }
    santaSent = await send(msg.chatId, santa, `santa-${msg.eventId}`, msg.service).then((r) => r.ok).catch(() => false);
  }
  // Our own replies are redacted for the public mirror too: the Stop it steps include a helpline number.
  await addTurn({ at: new Date().toISOString(), direction: "out", text: redactForPublic(santaSent ? `${result.reply}\n${result.santa}` : result.reply) /* the private report link is never mirrored */, latency_ms });
  // Last of all, after every reply has gone: count this person for Merry Shipmas. Hashed id only. Never throws.
  const tracked = await trackLinqUser(who);
  console.log(JSON.stringify({ route: "linq", who, verdict: result.verdict, command: result.command, sent: sent.ok, status: sent.status, santa: santaSent, latency_ms, tracked }));
  const caughtUp = await catchUpUsers(); // once, after the key is first added
  if (caughtUp) console.log(JSON.stringify({ route: "linq", caught_up: caughtUp }));
  return { who, result, sent, latency_ms };
}
