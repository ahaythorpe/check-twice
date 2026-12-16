// Counts the real commits in each released version from git and writes
// src/lib/version-commits.json for /progress and /learned. Vercel builds from a
// shallow copy with no history. so this is run on Bella's computer at release
// time and the file is committed. Merge commits are not counted.
// Run:  node scripts/version-commits.mjs            (tags only)
//       node scripts/version-commits.mjs v3.8.1     (also the version about to be tagged.
//                                                    counted to HEAD plus the one commit that holds this file)
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();
const next = process.argv[2];
const tags = git("tag", "--sort=creatordate").split("\n").filter((t) => /^v\d+\.\d+\.\d+$/.test(t));
const versions = {};
let prev = "";
for (const tag of tags) {
  versions[tag] = { commits: Number(git("rev-list", "--count", "--no-merges", prev ? `${prev}..${tag}` : tag)), sha: git("rev-parse", "--short=7", `${tag}^{commit}`), at: git("log", "-1", "--format=%cI", `${tag}^{commit}`), ...(prev ? { prev } : {}) };
  prev = tag;
}
let extra = 0;
if (next && !versions[next]) {
  extra = 1;
  versions[next] = { commits: Number(git("rev-list", "--count", "--no-merges", `${prev}..HEAD`)) + 1, prev };
}
const end = next && extra ? "HEAD" : prev;
const out = {
  upTo: next && extra ? next : prev,
  commits: Number(git("rev-list", "--count", "--no-merges", end)) + extra,
  pullRequests: git("log", "--merges", "--oneline", "--grep=Merge pull request", end).split("\n").filter(Boolean).length + extra,
  versions,
};
writeFileSync("src/lib/version-commits.json", JSON.stringify(out, null, 1) + "\n");
console.log(`version commits: ${Object.keys(versions).length} versions. ${out.commits} commits. ${out.pullRequests} pull requests. up to ${out.upTo}`);
