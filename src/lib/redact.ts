// Strip personal details before text is logged, shown on /api/turns or sent to an AI.
import { BRANDS } from "./brain";

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
// 8+ digits, allowing spaces, dashes, dots, brackets and a leading +.
const PHONE_RE = /\+?\(?\d[\d\s().-]{6,}\d/g;
// Names in the usual places: greetings, sign-offs and introductions.
// Family words (Mum, Dad...) are kept because they matter to the scam check.
const KEEP = new Set(["mum", "mom", "mam", "dad", "mummy", "daddy", "nan", "nanna", "grandma", "grandpa", "there", "all", "team", "everyone", "customer", "sir", "madam", "australia", ...Object.keys(BRANDS)]);
const NAME = "([A-Z][a-z'’-]+(?:\\s[A-Z][a-z'’-]+)?)";
const NAME_PATTERNS = [
  new RegExp(`\\b(Hi|Hey|Hello|Dear|Thanks|Thank you|Cheers|Regards|Love)\\s*,?\\s+${NAME}`, "g"),
  new RegExp(`(\\s[-–—~]\\s*)${NAME}\\b(?=[\\s,.!]|$)`, "g"),
  new RegExp(`\\b(my name is|my name's|this is|it's|I'm|I am)\\s+${NAME}`, "g"),
];

export function redact(text: string): string {
  return text
    .replace(EMAIL_RE, "[email]")
    .replace(PHONE_RE, (m) => (m.replace(/\D/g, "").length >= 8 ? "[phone]" : m));
}

// Stronger redaction for anything shown publicly (the /api/turns mirror).
export function redactForPublic(text: string): string {
  let out = redact(text);
  for (const re of NAME_PATTERNS) {
    out = out.replace(re, (whole: string, _lead: string, name: string) => {
      if (KEEP.has(name.split(/\s/)[0].toLowerCase())) return whole;
      return whole.slice(0, whole.length - name.length) + "[name]";
    });
  }
  return out;
}
