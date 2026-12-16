// Proof (Bella. 17 Dec): every warning sign links to the official page that names it.
import type { CheckResult } from "@/lib/brain";
import { bibliography } from "@/lib/country";

export function Proof({ result }: { result: Pick<CheckResult, "flags"> }) {
  const { cites } = bibliography((result.flags ?? []) as Parameters<typeof bibliography>[0]);
  if (!cites.length) return null;
  return (
    <section data-proof className="w-full rounded-2xl bg-white p-3 ring-1 ring-[#ead9b4]">
      <h3 className="text-[16px] font-bold">Proof. Check it yourself:</h3>
      <ul className="mt-1.5 flex flex-col gap-2 text-[15px] leading-relaxed">
        {cites.map((c) => (
          <li key={c.n}>
            <a href={c.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
              {c.source}: {c.title} ↗
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
