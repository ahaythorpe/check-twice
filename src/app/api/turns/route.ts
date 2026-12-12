// Public mirror of the last 5 turns, with phone numbers, emails and names removed.
// Judges open this directly, so it must never answer 500: any store error gives
// an empty list instead (docs/RELIABILITY.md, rule 6).
import { connection } from "next/server";
import { lastTurns } from "@/lib/store";
import { safeTurns } from "@/lib/turns";

export async function GET() {
  await connection(); // always read live, never prerender
  return Response.json({ turns: await safeTurns(lastTurns) });
}
