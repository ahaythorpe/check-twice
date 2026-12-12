// Strip phone numbers and email addresses before text is logged or sent to an AI.
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
// 8+ digits, allowing spaces, dashes, dots, brackets and a leading +.
const PHONE_RE = /\+?\(?\d[\d\s().-]{6,}\d/g;

export function redact(text: string): string {
  return text
    .replace(EMAIL_RE, "[email]")
    .replace(PHONE_RE, (m) => (m.replace(/\D/g, "").length >= 8 ? "[phone]" : m));
}
