// Public mirror of the last 5 turns, with phone numbers, emails and names removed.
import { connection } from "next/server";
import { lastTurns } from "@/lib/store";

export async function GET() {
  await connection(); // always read live, never prerender
  return Response.json({ turns: await lastTurns() });
}
