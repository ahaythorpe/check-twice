"use client";
// What people see in the Merry Shipmas gallery (Bella. 20 Dec: "when people see the app preview it is not very inviting").
// Only inside an embedded frame. One clear picture: the Elf waving, the slogan, two big buttons. The busy top of the page follows below.
import { useEffect, useState } from "react";
import { EmbedBanner } from "./EmbedBanner";
import { isEmbedded } from "@/lib/embedded";

export const HERO = {
  bubble: "Got a weird text? I check it twice.",
  title: "Scam text? Text the Elf.",
  sub: "NAUGHTY or NICE in seconds. No app. No sign in.",
  start: "Text START to the Elf",
  try: "Watch it check a scam",
};

export function EmbedHero({ sms }: { sms?: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (isEmbedded()) queueMicrotask(() => setOn(true));
  }, []);
  if (!on) return null;
  const tryIt = () => {
    document.getElementById("scan-top")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    window.setTimeout(() => document.querySelector<HTMLButtonElement>("[data-sample]")?.click(), 500);
  };
  return (
    <section data-embed-hero aria-label="Check Twice" className="embed-hero">
      <EmbedBanner />
      <span aria-hidden className="eh-spark eh-spark-a">✦</span>
      <span aria-hidden className="eh-spark eh-spark-b">✦</span>
      <span aria-hidden className="eh-spark eh-spark-c">❄</span>
      <div className="eh-stage">
        <p className="eh-bubble">{HERO.bubble}</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/web/elf-detective.webp" alt="The Detective Elf waves hello" width={120} height={162} className="eh-elf" />
      </div>
      <h1 className="eh-title display">{HERO.title}</h1>
      <p className="eh-sub">{HERO.sub}</p>
      <div className="eh-buttons">
        {sms && (
          <a href={sms} data-eh-start className="eh-btn eh-btn-red">
            💬 {HERO.start}
          </a>
        )}
        <button type="button" data-eh-try onClick={tryIt} className="eh-btn eh-btn-green">
          ▶ {HERO.try}
        </button>
      </div>
    </section>
  );
}
