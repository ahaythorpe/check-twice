"use client";
// "Try a real scam": 12 demo messages (10 scams, 2 genuine). Tapping a card
// runs the real check in the scan box above: no typing needed.
import { DEMO_ITEMS, type DemoItem } from "@/lib/demo";

const KIND = { sms: "Text", email: "Email", screenshot: "Screenshot" } as const;

function Card({ d }: { d: DemoItem }) {
  const run = () => {
    window.dispatchEvent(new CustomEvent("elf:scan", { detail: d.text }));
    document.getElementById("scan-top")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  return (
    <li className="flex">
      <button type="button" onClick={run} data-demo={d.id} className="group flex w-full flex-col gap-2 rounded-2xl border border-line bg-[#173826] p-3 text-left transition-transform hover:-translate-y-0.5 active:scale-[0.98]">
        <span className="flex items-center justify-between gap-2 text-[12px] font-bold tracking-wide uppercase">
          <span className="text-gold">{d.label}</span>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-fg">{KIND[d.kind]}</span>
        </span>
        {d.kind === "email" ? (
          <span className="flex flex-1 flex-col rounded-lg bg-white text-ink">
            <span className="border-b border-[#e6e0d6] px-2.5 py-1.5 text-[12px] font-bold">{d.from}</span>
            <span className="line-clamp-4 px-2.5 py-1.5 text-[13px] leading-snug">{d.text}</span>
          </span>
        ) : d.kind === "screenshot" ? (
          <span className="flex flex-1 flex-col rounded-xl border-[3px] border-black bg-white text-ink">
            <span className="flex items-center justify-between px-2.5 pt-1 text-[10px] font-bold text-[#5b6b64]">
              <span>9:41</span>
              <span>{d.from}</span>
            </span>
            <span className="m-2 line-clamp-4 rounded-[14px_14px_14px_4px] bg-[#e9e9eb] px-2.5 py-1.5 text-[13px] leading-snug">{d.text}</span>
          </span>
        ) : (
          <span className="flex flex-1 flex-col gap-1">
            <span className="text-[11px] font-semibold text-muted">{d.from}</span>
            <span className="line-clamp-4 rounded-[16px_16px_16px_4px] bg-[#e9e9eb] px-3 py-2 text-[13px] leading-snug text-ink">{d.text}</span>
          </span>
        )}
        {/* A proper button to press. not a text link (Bella. 15 Dec). The whole card is the tap target. */}
        <span data-check-button className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gold px-4 text-[15px] font-bold text-[var(--on-accent)] shadow-[0_3px_0_rgb(0_0_0/0.18)] group-hover:brightness-105">
          <svg aria-hidden viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
          </svg>
          Send this to the Elf
        </span>
      </button>
    </li>
  );
}

// v3.9.0: the twelve cards were a third of the page (a tester. 16 Dec: "the page
// is very long"). They now sit in a drop down under their heading.
export function DemoGallery() {
  return (
    <section aria-labelledby="samples-heading" className="mt-4 flex w-full max-w-xl flex-col items-center gap-3 lg:max-w-none">
      <details data-demo-drop className="page-drop w-full">
        <summary>
          <h2 id="samples-heading" className="display text-[1.35rem] leading-tight font-bold">
            Try a fake scam text
          </h2>
          <span className="text-[13px] font-semibold opacity-80">Twelve sample messages. Two are genuine. Tap to open</span>
        </summary>
        <p className="mx-auto mt-3 max-w-xl text-center text-base text-muted">Messages like the ones going round Australia. Tap one and the Elf checks it for real.</p>
        <ul className="mt-3 grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DEMO_ITEMS.map((d) => (
            <Card key={d.id} d={d} />
          ))}
        </ul>
        <p className="mx-auto mt-3 max-w-xl text-center text-[12px] text-muted">
          Written for this demo. They are based on the kinds of scam that Scamwatch and the ACMA and Services Australia and Australia Post warn about. They are not real people&apos;s messages and the links in them are made up.
        </p>
      </details>
    </section>
  );
}
