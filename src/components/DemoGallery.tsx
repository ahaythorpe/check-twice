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
      <button type="button" onClick={run} data-demo={d.id} className="group flex w-full flex-col gap-2 rounded-2xl border border-line bg-[var(--panel)] p-3 text-left transition-transform hover:-translate-y-0.5 active:scale-[0.98]">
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
        <span className="text-[13px] font-bold text-gold group-hover:underline">Check this one →</span>
      </button>
    </li>
  );
}

export function DemoGallery() {
  return (
    <section aria-labelledby="demo-heading" className="mt-8 flex w-full flex-col items-center gap-3">
      <h2 id="demo-heading" className="display text-center text-[2rem] leading-[1.05] font-bold sm:text-4xl">
        Try a real scam
      </h2>
      <p className="max-w-xl text-center text-base text-muted">Twelve messages like the ones going round Australia. Two are genuine. Tap one and the Elf checks it for real.</p>
      <ul className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {DEMO_ITEMS.map((d) => (
          <Card key={d.id} d={d} />
        ))}
      </ul>
      <p className="max-w-xl text-center text-[12px] text-muted">
        Written for this demo. They are based on the kinds of scam that Scamwatch and the ACMA and Services Australia and Australia Post warn about. They are not real people&apos;s messages and the links in them are made up.
      </p>
    </section>
  );
}
