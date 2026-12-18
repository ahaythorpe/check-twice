"use client";
// The Elf agent's own job (Bella. 18 Dec): messaging says IS IT a scam. the agent helps you SORT
// IT OUT. Say what happened and get a checklist with a progress ring. real report links and
// your country's numbers to tap. Every link and number comes from data/agents and data/contacts.
import { useState } from "react";
import { agentFor } from "@/lib/agents";
import type { CheckResult } from "@/lib/brain";
import { familyNote } from "@/lib/checklist";
import { REPORT_PLACE } from "@/lib/country";
import { warnPath, SITE } from "@/lib/share";
import { IDCARE, IDCARE_PHONE } from "@/lib/stopit";
import { effectiveCountry } from "./CountryPill";
import { WithTel } from "./Tel";

type What = "clicked" | "paid" | "code" | "family";
const CHOICES: [What, string, string][] = [
  ["clicked", "I tapped the link", "🔗"],
  ["paid", "I paid or sent money", "💸"],
  ["code", "I shared a code or password", "🔑"],
  ["family", "Help me warn my family", "👪"],
];

interface Step {
  title: string;
  detail?: string;
  links?: { label: string; href: string }[];
  banks?: boolean;
  copy?: boolean;
  imessage?: string; // the word to text the Elf for this step (Linq)
}

export function ElfHelper({ result }: { result?: CheckResult }) {
  const [what, setWhat] = useState<What | null>(null);
  const [done, setDone] = useState<ReadonlySet<number>>(new Set());
  const [bank, setBank] = useState("");
  const [copied, setCopied] = useState(false);
  const country = result?.country ?? effectiveCountry() ?? "AU";
  const agent = agentFor(country);
  const place = REPORT_PLACE[country];

  const report: Step = {
    title: "Report it",
    imessage: "1",
    detail: place.forward ? `Forward the scam text to ${place.forward}.` : country === "OTHER" ? "Use your own country's fraud or consumer protection line." : undefined,
    links: agent.report.places.map((p) => ({ label: p.label, href: p.url })),
  };
  const callBank: Step = { imessage: "PAID", title: "Call your bank now", detail: "Use a number from this list or the back of your card. Say what happened and ask them to stop the payment.", banks: true };
  const identity: Step[] = country === "AU" ? [{ title: "Worried about your identity?", detail: `IDCARE helps for free on ${IDCARE_PHONE}.`, links: [{ label: "IDCARE", href: IDCARE }] }] : [];
  const path = result ? warnPath(result) : undefined;
  const note = result && result.verdict !== "NICE" ? familyNote(result) : "Heads up family. A scam is going around. Do not tap links in surprise texts. Call us on the number you already have.";

  const steps: Record<What, Step[]> = {
    clicked: [
      { title: "Close the page. Type nothing into it" },
      { title: "Did you type a password or card number?", detail: "Change that password on the real site you open yourself. If it was a card number call your bank." },
      callBank,
      report,
    ],
    paid: [callBank, { title: "Keep the proof", detail: "Screenshot the message and the payment. Do not delete them." }, report, ...identity],
    code: [
      { title: "Change that password now", detail: "Open the real app or site yourself. Turn on two step sign in." },
      { title: "Sign out everywhere else", detail: "Look for devices or sessions in the account settings." },
      callBank,
      report,
      ...identity,
    ],
    family: [
      { title: "Send your family this warning", imessage: "3", detail: note, copy: true, links: path ? [{ label: "Open the warning page", href: `${SITE}${path}` }] : undefined },
      { title: "Agree a family password", detail: "A word only you know. Ask for it before anyone sends money." },
      { title: "Tell them to call the old number", detail: "A real relative will pick up or call back." },
    ],
  };

  const list = what ? steps[what] : [];
  const share = list.length ? done.size / list.length : 0;
  const pick = agent.banks.find((b) => b.id === bank);

  return (
    <section data-elf-helper aria-labelledby="helper-heading" className="flex w-full flex-col gap-3 rounded-2xl bg-white p-3 text-[#1b1b1b] ring-2 ring-gold">
      <h3 id="helper-heading" className="display text-[18px] font-bold">
        Sort it out. What happened?
      </h3>
      <div role="group" aria-label="What happened" className="grid grid-cols-2 gap-2">
        {CHOICES.map(([id, label, icon]) => (
          <button key={id} type="button" aria-pressed={what === id} onClick={() => (setWhat(id), setDone(new Set()))} className={`flex min-h-16 flex-col items-center justify-center rounded-xl border-2 border-[#1b1b1b] px-2 text-center text-[14px] leading-tight font-bold ${what === id ? "bg-[#1f3a2d] text-white" : "bg-white"}`}>
            <span aria-hidden className="text-[20px]">
              {icon}
            </span>
            {label}
          </button>
        ))}
      </div>
      {what && (
        <>
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 36 36" className="size-16 shrink-0 -rotate-90" aria-hidden>
              <circle cx="18" cy="18" r="15" fill="none" stroke="#eadfc4" strokeWidth="5" />
              <circle cx="18" cy="18" r="15" fill="none" stroke="#1e8e5a" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${share * 94.25} 94.25`} className="transition-all" />
            </svg>
            <p role="status" className="text-[16px] font-bold">
              {done.size === list.length ? "All done. Well handled." : `${done.size} of ${list.length} steps done`}
            </p>
          </div>
          <ol className="flex flex-col gap-2">
            {list.map((s, i) => (
              <li key={`${what}-${s.title}`} className={`flex gap-2.5 rounded-xl p-2.5 ring-1 ring-line ${done.has(i) ? "bg-[#e6f4ea]" : "bg-[#fffaf0]"}`}>
                <input id={`h-${what}-${i}`} type="checkbox" checked={done.has(i)} onChange={(e) => setDone((d) => new Set(e.target.checked ? [...d, i] : [...d].filter((x) => x !== i)))} className="mt-0.5 size-6 shrink-0 accent-[#1e8e5a]" />
                <div className="min-w-0 flex-1">
                  <label htmlFor={`h-${what}-${i}`} className="text-[15px] font-bold">
                    {i + 1}. {s.title}
                  </label>
                  {s.detail && (
                    <p className="text-[14px] leading-snug break-words">
                      <WithTel text={s.detail} />
                    </p>
                  )}
                  {s.imessage && (
                    <p data-imessage-step className="mt-1 inline-block rounded-full bg-[#1f7aec] px-2.5 py-0.5 text-[12px] font-bold text-white">
                      iMessage: reply {s.imessage}
                    </p>
                  )}
                  {s.banks && agent.banks.length > 0 && (
                    <div className="mt-1.5">
                      <select aria-label="Your bank" value={bank} onChange={(e) => setBank(e.target.value)} className="min-h-11 w-full rounded-lg border border-line bg-white px-2 text-[16px]">
                        <option value="">Choose your bank</option>
                        {agent.banks.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                      {pick && (
                        <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[15px]">
                          <a href={`tel:${pick.fraud.replace(/[^\d+]/g, "")}`} className="btn btn-check min-h-11 px-4 text-[15px] no-underline">
                            📞 Call {pick.name} {pick.fraud}
                          </a>
                        </p>
                      )}
                    </div>
                  )}
                  {s.copy && (
                    <button type="button" className="chip mt-1.5 min-h-11 max-w-full border-ink bg-[#f6e3a6] text-[14px] font-bold whitespace-normal" onClick={() => void navigator.clipboard.writeText(note).then(() => setCopied(true), () => setCopied(false))}>
                      {copied ? "✓ Copied" : "Copy the warning"}
                    </button>
                  )}
                  {s.links && s.links.length > 0 && (
                    <p className="mt-1.5 flex flex-wrap gap-2">
                      {s.links.map((l) => (
                        <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="chip min-h-11 border-ink bg-white text-[14px] font-bold text-ink no-underline">
                          {l.label} ↗
                        </a>
                      ))}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
