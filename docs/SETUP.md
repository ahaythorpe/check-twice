# Check Twice: going live with Linq

Do these once the Linq sandbox number is ready. No step here needs code changes.
Never paste keys into chat, GitHub or the README. They only go in `.env.local` (your laptop) and Vercel (the live site).

## 1. Get your Linq details

1. Register through the Merry Shipmas link: https://linqapp.com/s/events/merry-shipmas
2. In the Linq dashboard, copy:
   - your **API key** → `LINQ_API_KEY`
   - your **phone number** in +1 format → `LINQ_PHONE_E164`. Our sandbox number is `+16505319005`

## 2. Make a hashing secret

Run this once and copy the output → `HASH_SECRET` (it hashes sender numbers; keep it the same forever, or user counts reset):

```bash
openssl rand -hex 32
```

## 3. Deploy the site and register the webhook

1. Deploy to Vercel (Import the GitHub repo `check-twice`, framework Next.js). Note the URL, e.g. `https://check-twice.vercel.app`.
2. Create the webhook subscription. The response contains a `signing_secret` starting `whsec_`, shown **only once**: that's `LINQ_WEBHOOK_SECRET`.

```bash
curl -X POST https://api.linqapp.com/api/partner/v3/webhook-subscriptions \
  -H "Authorization: Bearer $LINQ_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"target_url":"https://check-twice.vercel.app/api/linq/webhook?version=2026-02-03","subscribed_events":["message.received"]}'
```

(Or add it in the Linq dashboard with the same URL and the `message.received` event.)
Use the exact final URL: no `www` change, no trailing slash, `https`. Linq does not follow redirects properly.

## 4. Put the values in both places

**Your laptop:** create `.env.local` in the project folder (it's ignored by git):

```
LINQ_API_KEY=...
LINQ_WEBHOOK_SECRET=whsec_...
LINQ_PHONE_E164=+16505319005
HASH_SECRET=...
OPENAI_API_KEY=        # optional: leave blank to use the free rule layer only
MS_INGEST_KEY=         # Merry Shipmas tracking, from My Project → Connect your app (next step)
```

**Vercel:** Project → Settings → Environment Variables, add the same names and values for Production, then redeploy.

## 5. The home page button

The "Text START" button turns on by itself once `LINQ_PHONE_E164` is set (redeploy on Vercel after adding it; restart `npm run dev` locally). Until then it shows greyed out as "number coming soon", so nobody can text a placeholder number by accident.

## 6. First-message rule

Linq doesn't allow links or media in the first message of a conversation. The first reply to each person (and START/HELP) never contains a website: it says "open the AusPost app" instead. Websites only appear in later replies such as REAL. This is enforced in code and tested.

## 7. Test it

1. Open the live site: `/` and `/api/health` should both load (HTTP 200).
2. From your phone, text START to the Linq number, then paste a scam, e.g. the AusPost one from `tests/brain.test.ts`.
3. You should get the 🔴 NAUGHTY reply within a few seconds. Reply WARN, REAL, REPORT.
4. Open `/api/turns`: your last 5 turns appear with phone numbers, emails and names removed.
5. Vercel → Logs shows lines like `{"route":"linq","who":"u_…","verdict":"NAUGHTY","sent":true}`. If `sent` is false, check `LINQ_API_KEY`. A `rejected: bad_signature` line means `LINQ_WEBHOOK_SECRET` doesn't match the subscription.

## Shared storage

Chat memory (for STOP IT and FAMILY), duplicate checks, rate limits and the turns mirror live in Upstash Redis, added from the Vercel Marketplace (free plan, resource `check-twice-store`). Vercel sets `KV_REST_API_URL` and `KV_REST_API_TOKEN` for Production by itself. Locally those are not set, so `npm run dev` and the tests use memory. If Redis is ever down the app falls back to memory and keeps replying.
