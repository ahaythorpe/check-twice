# Reliability rules (read before every PR)

## Why

The Linq brief disqualifies an entry for any of these:

- a dead number or a broken webhook: 4xx/5xx answers, failing the whsec\_ 300 s replay guard, or hanging for over 60 s
- a login wall, OAuth gate or card prompt in front of the START button or the live mirror
- personal data (phone numbers, emails) on /api/turns

So every PR keeps these rules. If a change breaks one, it doesn't merge.

## The rules

Status checked against `main` on 13 Dec 2026.

| # | Rule | Status today | Where |
| --- | --- | --- | --- |
| 1 | Webhook answers 200 fast (under ~1 s) and does the slow work (verdict, Linq send, tracking) after the response | DONE | `src/app/api/linq/webhook/route.ts` passes `after()` to `processWebhook` in `src/lib/webhook.ts`, which schedules `handleInbound` and returns 200 |
| 2 | Bad signature or old timestamp: 401 quietly, one log line with no message text, never throw | DONE | `verifyWebhook` in `src/lib/linq.ts` + `processWebhook`: 401 `{"error":"unauthorized"}` and a one-line log for every reason, including a missing `LINQ_WEBHOOK_SECRET` (logged as `no_secret`) |
| 3 | Dedupe by webhook-id / event_id before any work; a repeat returns 200 and does nothing | DONE | `markSeen` in `src/lib/store.ts`, called in `processWebhook`. Shared in Redis (Upstash) with `SET NX`, so a repeat is caught on every instance and after a restart; falls back to memory if Redis is down |
| 4 | Brain has a 6 s timeout and a canned fallback ("My magnifying glass fogged up. Send it again?"); whole reply path well under 15 s, never over 60 s | DONE | `llmCheck` in `src/lib/llm.ts` times out at 6 s and `checkMessage` in `src/lib/brain.ts` falls back to the rule layer. Any thrown error sends the canned reply once (`handleInbound` wraps the whole path). The worst case is 6 s AI + 6 s Linq send = 12 s |
| 5 | Every outbound call (Linq send, Merry Shipmas tracking, AI) has try/catch and a timeout; tracking never blocks a reply | PARTLY | Linq send: 6 s timeout in `sendText`, caught in `handleInbound`. Read receipt and typing bubble: 2 s cap in `showWorking`, errors swallowed, runs alongside the check. AI: 6 s, caught in `llmCheck`. Merry Shipmas tracking: 3 s timeout in `trackLinqUser` (`src/lib/track.ts`), runs after the replies, never throws |
| 6 | `/`, `/api/health` and `/api/turns` never return 500: health makes no database or network call; turns returns `[]` on any store error | PARTLY | `src/app/api/health/route.ts` is static: DONE. `src/app/api/turns/route.ts` reads through `safeTurns` (`src/lib/turns.ts`): any store error gives `{ turns: [] }` |
| 7 | No personal data on /api/turns: phone numbers and emails stripped, hashed ids only | DONE | `redactForPublic` in `src/lib/redact.ts`, used by `handleInbound` in `src/lib/handle.ts` before `addTurn`, on what people send and on our own replies. Sender ids aren't in turns at all |
| 8 | A missing env var degrades instead of crashing | PARTLY | No `OPENAI_API_KEY`: rules only (`llmCheck`). No `LINQ_API_KEY`: logs and skips the send (`sendText`). No `HASH_SECRET`: one log line and temporary `tmp_` ids that never count for tracking (`hashSender`), so the reply still goes out. No `LINQ_WEBHOOK_SECRET`: quiet 401 and a `no_secret` log line (rule 2) |
| 9 | Rate limits stay on | DONE | `src/lib/ratelimit.ts`: 20 checks per sender per hour (`handleInbound`), 30 per IP per hour (`src/app/api/brain/route.ts`). Counted in Redis, memory if Redis is down |
| 10 | No `export const dynamic` (Cache Components is on) | DONE | `cacheComponents: true` in `next.config.ts`; no `export const dynamic` in `src/`. Use `await connection()` for live routes, as `/api/turns` does |

## Pre-merge checklist (copy into every PR body)

```markdown
- [ ] `npm test` passes
- [ ] `npm run build` passes
- [ ] On the Vercel preview: `curl -s -o /dev/null -w "%{http_code}" <preview>/` prints 200
- [ ] On the Vercel preview: `curl -s -o /dev/null -w "%{http_code}" <preview>/api/health` prints 200
- [ ] `curl -s <preview>/api/turns` shows no phone numbers or emails
- [ ] Webhook PRs only: a forged request returns 401 and a duplicate event is ignored (tests cover both)
```

## Uptime

- Add a free monitor (UptimeRobot or Better Stack free tier) on `https://<vercel-domain>/api/health` every 5 minutes, with email alerts to Bella.
- Each evening, before tagging the release, check the Vercel logs for 4xx/5xx on `/api/linq/webhook` and for `handler_failed` lines.
- Keep the Linq number, Vercel and the store live until scores lock (Thu 24 Dec 12:00 UTC).

## Gaps to fix

One small PR each, in this order. Not fixed yet.

1. ~~Rule 8: if `HASH_SECRET` is missing, log one line and reply anyway instead of throwing in `hashSender`.~~ Fixed: temporary `tmp_` ids, tests in `tests/reliability.test.ts`.
2. ~~Rule 4: wrap `handleInbound` so any thrown error still sends "My magnifying glass fogged up. Send it again?".~~ Fixed: `FOGGED` in `src/lib/handle.ts`, tests in `tests/reliability.test.ts`.
3. ~~Rule 4: keep the whole reply under 15 s, e.g. AI timeout 6 s and Linq send timeout 6 s.~~ Fixed: `AI_TIMEOUT_MS` and `SEND_TIMEOUT_MS`, both 6 s.
4. ~~Rule 2: decide on `no_secret`.~~ Fixed: quiet 401, never a 5xx; watch the Vercel logs for `no_secret`. Was: 500 makes Linq retry, but it counts as a 5xx. Add a startup check, or a `/api/health` field, so a missing secret shows up before judges see it.
5. ~~Rule 6: wrap `lastTurns()` in `/api/turns` with try/catch that returns `{ turns: [] }`.~~ Fixed: `safeTurns`, tests in `tests/reliability.test.ts`.
6. ~~Rule 3 and 9: when the store moves to Redis (Upstash), keep dedupe and rate limits there, and fall back to memory if Redis is down.~~ Fixed: `src/lib/redis.ts`, `store.ts`, `ratelimit.ts`; tests in `tests/store.test.ts`.
7. ~~Rule 5: when Merry Shipmas tracking lands, give it a 3 s timeout, run it inside `after()`, and swallow its errors.~~ Fixed: `trackLinqUser` in `src/lib/track.ts` runs last in `handleInbound` (already inside `after()`), 3 s cap, never throws, once per person per day; tests in `tests/track.test.ts`.

## Keep it simple

No queues, no extra services, no heavy engineering. Each rule above is a few lines of code and one test. If a fix needs a new service, ask first.
