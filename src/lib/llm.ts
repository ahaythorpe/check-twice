// Optional LLM layer. Runs only when OPENAI_API_KEY is set on the server.
// Times out at 8s and the caller falls back to the rule layer.
import { redact } from "./redact";
import type { ScamType, Verdict } from "./brain";

const SYSTEM_PROMPT =
  "You are Check Twice, a calm scam-checking assistant for everyday people. Decide NAUGHTY (likely scam), NICE (no red flags found) or NOT_SURE. Never open links. Never say something is safe. Reply JSON {verdict, scam_type, reasons:[3 short plain-English], next_step}. scam_type is one of: parcel_fee, toll_fine, family_impersonation, job_scam, account_phishing, gift_card_or_crypto, code_theft, prize, gov_impersonation, suspicious_link, none.";

const TYPES: ScamType[] = ["parcel_fee", "toll_fine", "family_impersonation", "job_scam", "account_phishing", "gift_card_or_crypto", "code_theft", "prize", "gov_impersonation", "suspicious_link", "none"];

export interface LlmVerdict {
  verdict: Verdict;
  scam_type: ScamType;
  reasons: string[];
}

export async function llmCheck(text: string, timeoutMs = 8000): Promise<LlmVerdict | undefined> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return undefined;
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: redact(text) },
        ],
      }),
    });
    if (!res.ok) return undefined;
    const data = await res.json();
    const parsed = JSON.parse(data?.choices?.[0]?.message?.content ?? "{}");
    const verdict = ["NAUGHTY", "NICE", "NOT_SURE"].includes(parsed.verdict) ? (parsed.verdict as Verdict) : undefined;
    if (!verdict) return undefined;
    return {
      verdict,
      scam_type: TYPES.includes(parsed.scam_type) ? parsed.scam_type : "suspicious_link",
      reasons: Array.isArray(parsed.reasons) ? parsed.reasons.filter((r: unknown) => typeof r === "string").slice(0, 3) : [],
    };
  } catch {
    return undefined; // timeout, network or bad JSON: rule layer wins
  }
}
