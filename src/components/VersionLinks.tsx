// Under each version card on /progress and /learned: how many commits it took
// (counted from git. see scripts/version-commits.mjs). a link that lists
// exactly those commits on GitHub. and the release notes.
import { REPO_URL } from "@/lib/learned";
import { versionCommits } from "@/lib/version-commits";

export function VersionLinks({ tag }: { tag: string }) {
  const c = versionCommits(tag);
  return (
    <p data-version-links className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold">
      {c && (
        <a href={c.href} data-version-commits={c.commits} className="rounded-full bg-[#13233d] px-3 py-1 text-[#f3e2b3]">
          {c.label} ↗
        </a>
      )}
      {c?.sha && <code className="text-[12px] font-normal text-muted">{c.sha}</code>}
      <a href={`${REPO_URL}/releases/tag/${tag}`} className="underline underline-offset-4">
        Release notes for {tag}
      </a>
    </p>
  );
}
