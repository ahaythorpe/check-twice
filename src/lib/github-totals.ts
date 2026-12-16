// Live totals from GitHub (Bella. 17 Dec: "the commits are old. it is now like 600").
// Asked at most once an hour. If GitHub does not answer the number counted at the
// last release is shown instead. Never a guess.
import { cacheLife } from "next/cache";
import { COMMIT_TOTALS } from "./version-commits";

const API = "https://api.github.com";
const REPO = "ahaythorpe/check-twice";

async function ask(path: string): Promise<Response> {
  const r = await fetch(`${API}${path}`, { headers: { accept: "application/vnd.github+json" }, signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error(`GitHub said ${r.status}`);
  return r;
}

export async function githubTotals(): Promise<{ commits: number; pullRequests: number; live: boolean }> {
  "use cache";
  cacheLife("hours");
  try {
    // One commit a page: the number of the last page is the number of commits.
    const page = await ask(`/repos/${REPO}/commits?per_page=1`);
    const commits = Number(/[?&]page=(\d+)>; rel="last"/.exec(page.headers.get("link") ?? "")?.[1]);
    const merged = (await (await ask(`/search/issues?q=repo:${REPO}+is:pr+is:merged&per_page=1`)).json()) as { total_count?: number };
    if (!commits || !merged.total_count) throw new Error("no totals");
    return { commits, pullRequests: merged.total_count, live: true };
  } catch {
    return { commits: COMMIT_TOTALS.commits, pullRequests: COMMIT_TOTALS.pullRequests, live: false };
  }
}
