# Changelog

## v0 - 2026-12-13: project scaffold

## v0.1 - 2026-12-13: scam-check brain (rule layer + optional OpenAI layer), WARN/REAL/REPORT/HELP replies, POST /api/brain, tests

## v0.2 - 2026-12-13: Linq webhook (Standard Webhooks signature, 300s replay guard, dedupe), replies via Linq API, hashed senders, redacted 5-turn /api/turns, docs/SETUP.md

## v0.2.1 - 2026-12-13: no placeholder SMS button (shows only once LINQ_PHONE_E164 is set); "would send" log when LINQ_API_KEY is missing; tests that a retried webhook replies once with the verdict once

## v0.2.2 - 2026-12-13: first reply in each chat (and START/HELP) has no links or domains, per Linq go-live rules; sandbox number in SETUP

## v0.2.3 - 2026-12-13: fake ATO/myGov/Centrelink refund or debt texts with non-gov links are NAUGHTY; short links (bit.ly, tinyurl...) are a red flag

## Eval v1 - 2026-12-13 (rule layer, 30 messages: 18 scam, 12 real)
- Caught (NAUGHTY): precision 100.0%, recall 77.8% (TP 14, FP 0, FN 4, TN 12)
- Flagged (NAUGHTY or NOT SURE): precision 94.4%, recall 94.4% (TP 17, FP 1, FN 1, TN 11)
- Misses to fix next: "bank fraud team, reply with the code" (NICE), new-payee and fake-order alerts (NOT SURE), crypto investment (NOT SURE); false alarm: a real "Hi Mum, pick me up" text (NOT SURE).
