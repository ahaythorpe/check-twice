// Prints the notes people left in the feedback form. newest first. Private:
// run it on your own computer. never paste the output into the repo.
// Needs the store's keys in .env.local:  npx vercel env pull .env.local
// Run:  node --env-file=.env.local scripts/read-feedback.mjs
import { Redis } from "@upstash/redis";

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
if (!url || !token) {
  console.error("No store keys found. Run: npx vercel env pull .env.local");
  process.exit(1);
}
const notes = await new Redis({ url, token }).lrange("feedback:web", 0, 99);
if (!notes.length) console.log("No notes yet.");
for (const n of notes) {
  const f = typeof n === "string" ? JSON.parse(n) : n;
  console.log(`${f.at}  ${f.score}/5  ${f.name ?? "no name"}  ${f.mayShow ? "can go in What we learned" : "PRIVATE. do not publish"}\n  ${f.note}\n`);
}
