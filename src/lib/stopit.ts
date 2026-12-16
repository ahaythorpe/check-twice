// The "Stop it" checklist (docs/PRD.md, Core flow step 5): what to do after a
// NAUGHTY or NOT SURE verdict, matched to the scam. Each job belongs to one of
// the Elf Crew. Shared by the web card and the iMessage STOP IT reply.
import scripts from "../../data/scripts.json";
import { BRANDS, type CheckResult, type ScamType } from "./brain";
import { REPORT_PLACE } from "./country";
import { plainWords } from "./plain-words";
import { agentFor, type Bank } from "./agents";

// The scam type in plain words, to slot into "a fake ___ text".
export const SCAM_WORDS: Record<ScamType, string> = {
  parcel_fee: "parcel fee",
  toll_fine: "toll fine",
  family_impersonation: "\"new number\"",
  job_scam: "job offer",
  account_phishing: "account alert",
  gift_card_or_crypto: "gift card or crypto",
  code_theft: "security code",
  prize: "prize",
  gov_impersonation: "government refund",
  investment: "investment",
  suspicious_link: "link",
  none: "scam",
};

export const SCAMWATCH = "https://www.scamwatch.gov.au";
export const REPORTCYBER = "https://www.cyber.gov.au";
export const IDCARE = "https://www.idcare.org";
export const IDCARE_PHONE = "1800 595 160";

type About = Pick<CheckResult, "verdict" | "scam_type" | "brand" | "country">;

// Messenger Elf: the PRD's "Warn my family" line, word for word.
export function familyWarning(about: Pick<About, "scam_type">): string {
  return `📌 Family heads-up from the Elf: a fake ${SCAM_WORDS[about.scam_type]} text is going around. Don't tap the link. Forward it to Check Twice instead.`;
}

// Report Elf: a summary to paste into the Scamwatch form.
export function reportSummary(about: Pick<About, "scam_type" | "brand">): string {
  const who = about.brand ? ` pretending to be ${BRANDS[about.brand].name}` : "";
  return `I received a fake ${SCAM_WORDS[about.scam_type]} text${who}. I did not click the link or pay.`;
}

export interface StopStep {
  key: "dont" | "block" | "report" | "real" | "paid" | "warn";
  title: string;
  detail: string;
  elf?: string; // which Elf does this job
  how?: { iphone: string; android: string };
  links?: { label: string; href: string }[];
  when?: string; // "Report it today."
  banks?: Bank[]; // the paid step: this country's banks with their own fraud numbers
  unconfirmed?: string[]; // banks we could not confirm: they get the Other steps
  copy?: { label: string; text: string };
}

// Plain Words for every step: no commas and no dashes in what we wrote.
const plainStep = (s: StopStep): StopStep => ({ ...s, title: plainWords(s.title), detail: plainWords(s.detail), ...(s.how ? { how: { iphone: plainWords(s.how.iphone), android: plainWords(s.how.android) } } : {}) });

export function stopSteps(about: About): StopStep[] {
  if (about.verdict === "NICE") return [];
  const brand = about.brand ? BRANDS[about.brand] : undefined;
  const country = about.country ?? "AU";
  const place = REPORT_PLACE[country];
  const agent = agentFor(country);
  const steps: StopStep[] = [
    { key: "dont", title: "Don't tap the link or reply", detail: "Replying tells the sender your number is live." },
    {
      key: "block",
      title: "Block the sender",
      detail: "It takes a few taps.",
      how: {
        iphone: scripts.block.iphone.steps,
        android: scripts.block.android.steps,
      },
    },
    {
      key: "report",
      title: "Report it",
      detail: "Paste this summary into the Scamwatch form. Not in Australia? US: reportfraud.ftc.gov. UK: forward the text to 7726 and report at reportfraud.police.uk.",
      elf: "Report Elf",
      when: agent.report.when,
      // Straight to the form itself. Not a home page.
      links: agent.report.places.map((p) => ({ label: p.label, href: p.url })),
      copy: { label: "Copy the summary", text: reportSummary(about) },
    },
    {
      key: "real",
      title: brand ? `Check with the real ${brand.name.replace(/^the /, "")}` : "Call the real company",
      detail: brand
        ? `Use ${brand.official}. Type it in yourself; never use a number or link from the message.`
        : "Find their official number or app yourself; never use a number or link from the message.",
      elf: "Phone Book Elf",
    },
    {
      key: "paid",
      title: "Already paid or shared details?",
      detail: `Call your bank now on the number on your card. IDCARE can help for free on ${IDCARE_PHONE}.`,
      links: [{ label: "IDCARE", href: IDCARE }],
      banks: agent.banks,
      unconfirmed: agent.unconfirmed,
    },
    {
      key: "warn",
      title: "Warn my family",
      detail: "Send this to your family group chat.",
      elf: "Messenger Elf",
      copy: { label: "Copy the warning", text: familyWarning(about) },
    },
  ];
  if (country === "AU") return steps.map(plainStep);
  // The rest of the world: no one country's agency. Your own fraud line and your bank.
  if (country === "OTHER")
    return steps
      .map((s) =>
        s.key === "report"
          ? { ...s, detail: "Give this summary to your own country's fraud or consumer protection line. Then tell your bank.", links: undefined }
          : s.key === "paid"
            ? { ...s, detail: place.paid!, links: undefined }
            : s,
      )
      .map(plainStep);
  // Outside Australia: that country's own reporting place and bank advice.
  return steps.map((s) =>
    s.key === "report"
      ? { ...s, detail: `Forward the text to ${place.forward}, then paste this summary into the form at ${place.site}.` }
      : s.key === "paid"
        ? { ...s, detail: place.paid!, links: undefined }
        : s,
  ).map(plainStep);
}
