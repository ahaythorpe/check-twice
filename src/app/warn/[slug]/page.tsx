// /warn/[slug]: the warning a person sends their family. No message and no link from the scam.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { REPORT_PLACE } from "@/lib/country";
import { allWarnings, parseWarning, warningTitle } from "@/lib/share";
import { sealStill } from "@/lib/art";

export const generateStaticParams = () => allWarnings();

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const w = parseWarning((await params).slug);
  if (!w) return { title: "Check Twice: Santa's Scam Desk" };
  const title = `Family warning: ${warningTitle(w).toLowerCase()} is going around`;
  return { title, description: "Do not tap the link or pay. See what to do and check your own message.", openGraph: { title }, robots: { index: false, follow: false } };
}

async function Warning({ params }: { params: Promise<{ slug: string }> }) {
  const w = parseWarning((await params).slug);
  if (!w) notFound();
  const place = REPORT_PLACE[w.country];
  return (
    <section data-warning className="card flex w-full flex-col items-center gap-3 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={sealStill(w.verdict)} alt={w.verdict === "NAUGHTY" ? "Seal: NAUGHTY" : "Seal: NOT SURE"} width={110} height={110} />
      <h1 className="display text-3xl leading-tight font-bold">{warningTitle(w)} is going around</h1>
      <p className="text-[15px] font-semibold">Someone checked one and the Elf stamped it {w.verdict === "NAUGHTY" ? "NAUGHTY" : "NOT SURE"}. Their message is not on this page.</p>
      <ol className="flex w-full flex-col gap-2 text-left text-[16px]">
        <li className="rounded-xl bg-white p-3 ring-1 ring-line">1. Do not tap the link. Do not pay or share a code.</li>
        <li className="rounded-xl bg-white p-3 ring-1 ring-line">2. Call the company or person on a number you already have.</li>
        <li className="rounded-xl bg-white p-3 ring-1 ring-line">3. Block the sender and report it to {place.name} ({place.site}).</li>
      </ol>
      <Link href="/" className="btn btn-check w-full no-underline">
        Check your own message
      </Link>
    </section>
  );
}

export default function WarnPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center gap-4 px-4 py-6">
      <Suspense fallback={null}>
        <Warning params={params} />
      </Suspense>
    </main>
  );
}
