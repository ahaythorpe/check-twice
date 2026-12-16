// The real commit count behind each version. read from git by
// scripts/version-commits.mjs at release time. Never typed in by hand.
import data from "./version-commits.json";
import { REPO_URL } from "./learned";

type Entry = { commits: number; sha?: string; prev?: string; at?: string };
const VERSIONS = data.versions as Record<string, Entry>;

export const COMMIT_TOTALS = { commits: data.commits, pullRequests: data.pullRequests, upTo: data.upTo };

/** The time the version was tagged, as 07:33, on the computer that built it. Undefined until git has been asked. */
export const releaseTime = (tag: string): string | undefined => VERSIONS[tag]?.at?.slice(11, 16);

/** The commit count and a GitHub link that lists exactly those commits. Undefined if the version was never counted. */
export function versionCommits(tag: string): { commits: number; label: string; href: string; sha?: string } | undefined {
  const v = VERSIONS[tag];
  if (!v) return undefined;
  const href = v.prev ? `${REPO_URL}/compare/${v.prev}...${tag}` : `${REPO_URL}/commits/${tag}`;
  return { commits: v.commits, label: `${v.commits} ${v.commits === 1 ? "commit" : "commits"}`, href, sha: v.sha };
}
