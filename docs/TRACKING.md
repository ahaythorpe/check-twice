# How progress is tracked

Three logs, one row or entry per change. Judges read them in this order.

| File | One row per | What goes in |
| --- | --- | --- |
| `docs/FEEDBACK.md` | tester note | Who said what and when, the verdict before, the version and commits that fixed it, the verdict after, the eval score, and whether it is published on Merry Shipmas with the note linked |
| `docs/CHECK_LOG.md` | pull request | What changed, how to test it, which note drove it |
| `CHANGELOG.md` | version | What shipped, who it was driven by, the numbers |

Rules:
- Commits that answer a tester note start with `fix(<handle>):`. Other work uses `feat:`, `chore:` or `docs:`.
- Quotes are the tester's real words, copied from the Merry Shipmas feedback inbox. Never invented, never tidied.
- A cell we cannot fill honestly stays empty (clips and the Merry Shipmas link are filled by Bella by hand).
- `npm run log:commits -- "2 days ago"` prints the dated commit list for a clip or a release note.
- `npm run eval` prints the score that `/trust` shows; both read `data/eval.json`.

The plan these logs serve is `docs/PRD-v4.md`.
