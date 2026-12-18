// Three counters. three different numbers. said plainly so nobody thinks they are wrong.
import { COMMIT_TOTALS } from "@/lib/version-commits";
import { REPO_URL, VERSIONS } from "@/lib/learned";

export const SHIPMAS_SHIPS = 28; // each press of Ship on Merry Shipmas. as of 18 Dec

export function WhyNumbersDiffer() {
  return (
    <details data-why-numbers className="card text-[15px] leading-snug">
      <summary className="min-h-11 cursor-pointer content-center text-[17px] font-bold">Why Merry Shipmas says v{SHIPMAS_SHIPS} and GitHub says {VERSIONS.length}</summary>
      <ul className="mt-2 flex list-disc flex-col gap-2 pl-5">
        <li>
          <strong>Merry Shipmas: v{SHIPMAS_SHIPS}.</strong> It counts each time I pressed its <b>Ship</b> button to tell the judges a new version was ready. I press it less often.
        </li>
        <li>
          <strong>
            GitHub: {VERSIONS.length} releases.
          </strong>{" "}
          I give every change its own release so each tester note has its own version, its own pictures and its own code. One Merry Shipmas ship holds about three of them.
        </li>
        <li>
          <strong>Commits and merged changes:</strong> {COMMIT_TOTALS.commits} commits and {COMMIT_TOTALS.pullRequests} merged changes at the last release. Each change is a small branch merged by a pull request, so a commit count on Merry Shipmas can look smaller.
        </li>
      </ul>
      <p className="mt-2 text-[13px] text-muted">
        Check any of it yourself:{" "}
        <a href={`${REPO_URL}/releases`} className="font-semibold underline underline-offset-2">
          releases
        </a>
        {" · "}
        <a href={`${REPO_URL}/commits/main`} className="font-semibold underline underline-offset-2">
          commits
        </a>
        {" · "}
        <a href={`${REPO_URL}/pulls?q=is%3Apr+is%3Amerged`} className="font-semibold underline underline-offset-2">
          merged changes
        </a>
        .
      </p>
    </details>
  );
}
