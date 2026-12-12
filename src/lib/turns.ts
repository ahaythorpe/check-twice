// Read the public turns without ever throwing. If the store is down (it will be
// a network call once it moves to Redis) the mirror shows an empty list, and one
// log line says why.
import type { Turn } from "./store";

export async function safeTurns(read: () => Promise<Turn[]>): Promise<Turn[]> {
  try {
    const turns = await read();
    return Array.isArray(turns) ? turns : [];
  } catch {
    console.log(JSON.stringify({ route: "turns", error: "store_failed" }));
    return [];
  }
}
