# Check Twice

Check Twice is a scam-check service for the Merry Shipmas 2026 hackathon (Linq challenge): instead of clicking a suspicious link or replying to a dodgy message, you text it to us and get a plain-language verdict back, with no login and no app. Routes so far: `GET /api/health` returns `{ ok: true, service: "check-twice" }`; `GET /api/turns` returns `{ turns: [] }` (to become a redacted mirror of the last 5 turns); `POST /api/linq/webhook` returns `{ received: true }` (Linq inbound webhook, to be wired up). Copy `.env.example` to `.env.local` for keys; run with `npm run dev`.
