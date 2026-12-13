# Handoff: v1 done, v2 is yours

**Read first: [docs/NEXT_BUILD.md](NEXT_BUILD.md)** (the current build list and what is done).

From here you drive with Claude Code inside VS Code. Read `docs/PRD.md` (v2, Santa's Scam Desk) first; it's the source of truth.

Before every PR, follow docs/RELIABILITY.md.

## Read first

- docs/BUILD_PROMPT.md → start here: full build plan (Part A Linq end to end, Part B Santa's one-tap actions, Part C cleaner UI) and PR order.
- docs/STORYLINE.md → capture before/after screenshots and the story on every PR and tag.
- docs/design/claude-design-redesign-prompt.md → Claude Design redesign brief.
- `docs/PRD.md` → "Core flow: Scan it, explain it, stamp it, stop it" is THE product. The home page leads with the real scan box: paste or upload a text, email, link or screenshot → the Elf scans it → why, with red flags highlighted → REJECT / APPROVE / NOT SURE seal → Stop it checklist.
- `docs/PRD.md` → "Update 4: the Scam Squad vs the Elf Crew": rotating Aussie villains (Bin Chicken lead, Dodgy Galah, Drop Bear, Cane Toad, Krampus as a guest for the Nordic theme) and the five Elf Crew helpers. One villain joins per release.
- `docs/RELIABILITY.md` → follow before every PR.
- `docs/prompts/claude-code-ui-restyle-prompt.md` → the UI restyle brief.
- `docs/design/design-prompts.md` → image prompts 1–54; art already made is in `public/art/`.

## Rubric check (every PR)

| PR type | Progress 40 | Works 20 | Real users 20 | Memorable 20 | Linq requirement it protects |
| --- | --- | --- | --- | --- | --- |
| Linq/backend fix | ✓ | ✓ |  |  | whsec_ + 300 s replay; dedupe; <15 s reply; webhook never 5xx |
| Reliability gap | ✓ | ✓ |  |  | / and /api/health 200; /api/turns never 500; tracking never blocks a reply |
| New feature from feedback | ✓ | ✓ | ✓ |  | no links in reply 1; <15 s reply; no login |
| UI/visual | ✓ |  |  | ✓ | START above the fold; / 200 with no login |
| Copy/voice | ✓ |  |  | ✓ | never "safe"; no links in reply 1 |
| Docs/storyline | ✓ |  |  |  | none directly (keeps the proof judges click) |
| Release tag | ✓ | ✓ | ✓ |  | no PII on /api/turns; hashed_person_id for real inbound only |

Gate: every PR passes docs/RELIABILITY.md's pre-merge checklist before merge. A PR that could break a Linq requirement is not merged.

Every visible change follows docs/STORYLINE.md capture rule.

## Done in v1 "First seal" (tag v1.0.0)

- Companion page: hero, 3-bubble iMessage preview, START button (greyed until the Linq number is set), Try it box with 5 sample scams, verdict card with the wax seal stamp.
- Brain (`src/lib/brain.ts`): rule layer, no keys needed; optional OpenAI layer (`src/lib/llm.ts`) with a fixed JSON schema; numbered follow-ups 1 warn / 2 report / 3 real number; no links in the first reply.
- Linq webhook (`src/lib/webhook.ts`, `src/lib/linq.ts`): Standard Webhooks signature, 300 s replay guard, dedupe, 200 at once and the reply after.
- Privacy: senders hashed `u_<24 hex>` (`src/lib/hash.ts`), `/api/turns` redacts phones, emails and names.
- Extras now optional in the PRD but already built: rate limits, injection guard, eval set (`npm run eval`).
- 8 merged PRs, every change logged in `docs/CHECK_LOG.md`, release notes in `CHANGELOG.md`.

## Run it

```bash
npm run dev      # http://localhost:3000
npm test         # 99 tests
npm run eval     # precision / recall on data/eval.json
npm run build
```

## v2 "Santa's Scam Desk": steps only you can do

1. **Linq:** text Activate from your iPhone if the sandbox asks; copy your API key from the Linq dashboard.
2. **Keys on your laptop:** create `.env.local` (never commit it) with `LINQ_API_KEY`, `LINQ_PHONE_E164=+16505319005`, `HASH_SECRET` (`openssl rand -hex 32`), and later `LINQ_WEBHOOK_SECRET` and `MS_INGEST_KEY`.
3. **Vercel:** import the GitHub repo `check-twice` (Next.js), add the same env vars for Production, deploy. Check `/` and `/api/health` return 200 over HTTPS.
4. **Webhook:** register `https://<your-vercel-url>/api/linq/webhook?version=2026-02-03` for `message.received` (exact curl in `docs/SETUP.md`). The `whsec_` signing secret is shown once: put it in `LINQ_WEBHOOK_SECRET` in Vercel and redeploy.
5. **Merry Shipmas:** save the Linq number in My Project, copy `MS_INGEST_KEY` and the /u.js snippet from "Connect your app".
6. **Storage before judging:** the store and rate limits are in memory (`src/lib/store.ts`, `src/lib/ratelimit.ts`), which resets on Vercel cold starts. Add Upstash Redis or Neon from the Vercel Marketplace and swap those two files.

## v2 code to ask Claude Code for (per PRD)

- "🔎 Elf inspecting..." typing indicator at once, then the seal reply (Linq typing indicators guide).
- Elf welcome copy for START, Santa's Scam Desk naming on the page.
- Merry Shipmas tracking: POST hashed_person_id on channel `linq` for verified, deduplicated real inbound only; mocked in tests; a failure never blocks a reply.
- `/u.js` script tag in `src/app/layout.tsx`.
- `/learned` page and README "For judges" table (not built yet).

## Gotchas

- **Cache Components is on:** never add `export const dynamic = ...` to a route; it breaks the build. Use `await connection()` from `next/server` for live data (see `src/app/api/turns/route.ts`).
- **Next.js 16.5 differs from older docs:** read `node_modules/next/dist/docs/` before writing Next code (AGENTS.md says the same).
- **No links in the first reply to anyone** (Linq go-live rule). Enforced in `checkMessage` via `noLinks`; tests in `tests/linq.test.ts`.
- **Never the word "safe"** in any reply or screen (`tests/copy.test.ts` fails if it appears).
- **No sending without LINQ_API_KEY:** the server only logs "would send". Nothing on the Mac drives Messages.
- **Sandbox numbers can't text first (Error 2008):** never ask for a phone number on the web.
- Commits: one idea = one branch = one PR with 3 to 6 small emoji-titled commits + a CHECK_LOG entry; tag and release each version.
