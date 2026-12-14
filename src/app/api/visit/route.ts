// One visit to the site, counted for /progress. The browser sends a random id
// it made itself. We keep a scrambled copy and nothing else. Always answers 204:
// counting must never show an error to a visitor.
import { recordVisit } from "@/lib/visits";

export async function POST(request: Request) {
  try {
    const raw = await request.text();
    if (raw.length <= 200) {
      const id = (JSON.parse(raw) as { id?: unknown })?.id;
      const how = await recordVisit(id, request.headers.get("user-agent") ?? "");
      console.log(JSON.stringify({ route: "visit", how }));
    }
  } catch {
    // not JSON, or the store is down: nothing to count
  }
  return new Response(null, { status: 204 });
}
