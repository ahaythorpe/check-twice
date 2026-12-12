// What happens when a real person texts us: check the message, remember it, reply.
import { checkMessage } from "./brain";
import { hashSender } from "./hash";
import { redactForPublic } from "./redact";
import { addTurn, getLast, isFirstContact, setLast } from "./store";
import { sendText, type Inbound } from "./linq";

export type Sender = (chatId: string, text: string, idempotencyKey: string) => Promise<{ ok: boolean; status: number }>;

export async function handleInbound(msg: Inbound, send: Sender = sendText) {
  const started = Date.now();
  const who = hashSender(msg.sender); // raw number goes no further than this line
  const last = await getLast(who);
  const noLinks = await isFirstContact(who); // Linq: no links or domains in a first message
  const result = await checkMessage(msg.text.slice(0, 2000), { mode: msg.isGroup ? "family" : "solo", last, noLinks });

  await addTurn({ at: new Date(started).toISOString(), direction: "in", text: redactForPublic(msg.text).slice(0, 500), verdict: result.command ? undefined : result.verdict });
  if (!result.command) await setLast(who, { verdict: result.verdict, scam_type: result.scam_type, brand: result.brand });

  let sent = { ok: false, status: 0 };
  try {
    sent = await send(msg.chatId, result.reply, `reply-${msg.eventId}`);
  } catch {
    // network error or timeout: logged below, never with the message text
  }
  const latency_ms = Date.now() - started;
  await addTurn({ at: new Date().toISOString(), direction: "out", text: result.reply, latency_ms });
  console.log(JSON.stringify({ route: "linq", who, verdict: result.verdict, command: result.command, sent: sent.ok, status: sent.status, latency_ms }));
  return { who, result, sent, latency_ms };
}
