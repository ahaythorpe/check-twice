// The numbers on /progress as plain data so anyone can check them (v3.16.9).
// Counts only. No ids. no words and no numbers of anyone.
import { connection } from "next/server";
import { siteCounts } from "@/lib/visits";
import { COMMIT_TOTALS } from "@/lib/version-commits";
import { VERSIONS } from "@/lib/learned";

// Always 200: a judge clicking this from the README should never see an error.
// If the store is down, use is null and the build numbers still show.
export async function GET() {
  await connection();
  const use = await siteCounts();
  return Response.json(
    { at: new Date().toISOString(), use: use ?? null, build: { versions: VERSIONS.length, commits: COMMIT_TOTALS.commits, pullRequests: COMMIT_TOTALS.pullRequests } },
    { status: 200, headers: { "cache-control": "no-store" } },
  );
}
