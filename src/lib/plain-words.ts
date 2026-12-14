// Plain Words: app copy uses short plain sentences. No commas. No em dashes.
// No dashes used as punctuation. Full stops instead. Words the person or a
// source wrote, shown inside quote marks, stay exactly as written.
const QUOTED = /"[^"\n]*"|“[^”\n]*”/g;

function rewrite(text: string): string {
  return text
    .replace(/\s*[—–]\s*/g, ". ") // em and en dashes
    .replace(/ - /g, ". ") // a hyphen used as a dash
    .replace(/,(?=\d{3}\b)/g, "\u0000") // keep 1,204 together for now
    .replace(/;\s*/g, ". ")
    .replace(/,\s*/g, ". ")
    .replace(/\u0000/g, "")
    .replace(/\.\s*\.(?!\.)/g, ".") // no doubled full stops
    .replace(/([.!?:]) +([a-z])/g, (_m, stop: string, letter: string) => (stop === ":" ? `: ${letter}` : `${stop} ${letter.toUpperCase()}`));
}

export function plainWords(text: string): string {
  let out = "";
  let last = 0;
  for (const m of text.matchAll(QUOTED)) {
    out += rewrite(text.slice(last, m.index)) + m[0];
    last = m.index + m[0].length;
  }
  return out + rewrite(text.slice(last));
}

// True when app copy still has a comma or a dash used as punctuation outside quote marks.
export function hasCommaOrDash(text: string): boolean {
  return /[,—–]| - /.test(text.replace(QUOTED, ""));
}
