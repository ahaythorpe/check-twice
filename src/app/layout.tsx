import { VisitBeacon } from "@/components/VisitBeacon";
import type { Metadata, Viewport } from "next";
import { Baloo_2, Fraunces, Fredoka, M_PLUS_Rounded_1c, Nunito } from "next/font/google";
import Script from "next/script";
import { Suspense } from "react";
import { OpenOnJump } from "@/components/OpenOnJump";
import { AskElf } from "@/components/AskElf";
import { Snow } from "@/components/Snow";
import { EmbedFlag } from "@/components/EmbedFlag";
import { SMS_LINK } from "@/components/StartButton";
import { MS_PROJECT_ID } from "@/lib/track";
import "./globals.css";

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["SOFT"] }) // SOFT rounds the serifs: see .display;
// One layout and four skins (docs/design/regional-themes). Nunito for body
// everywhere. A round heading face per country. Only Fraunces and Nunito are
// preloaded: the others load when their theme is on.
const nunito = Nunito({ variable: "--font-inter", subsets: ["latin"] });
const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"], weight: ["600", "700"], preload: false });
const baloo = Baloo_2({ variable: "--font-baloo", subsets: ["latin"], weight: ["700", "800"], preload: false });
const mplus = M_PLUS_Rounded_1c({ variable: "--font-mplus", subsets: ["latin"], weight: ["700", "800"], preload: false });

// Sets the country theme before the first paint so the page never flashes the
// wrong colours: a theme in the link (?theme=uk. so a link from a text keeps the look). else the person's pick.
// else the clock's time zone. else the browser's region. else World.
const THEME_SCRIPT = `try{var m={au:"AU",us:"US",uk:"UK",world:"OTHER"},q=new URLSearchParams(location.search).get("theme");if(q&&m[q])localStorage.setItem("nn-theme",m[q]);var c=localStorage.getItem("nn-theme")||localStorage.getItem("nn-country"),l=(navigator.language||"").toLowerCase(),z="";try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}var g=z.indexOf("Australia/")===0?"au":/^Europe\\/(London|Belfast|Jersey|Guernsey|Isle_of_Man)$/.test(z)?"uk":(z.indexOf("America/")===0||z.indexOf("US/")===0)?((l==="en-us"||l.indexOf("-")<0)?"us":"world"):z?"world":l==="en-us"?"us":l==="en-gb"?"uk":l==="en-au"?"au":"world";var t=c==="AU"?"au":c==="US"?"us":c==="UK"?"uk":c==="OTHER"?"world":g;document.documentElement.dataset.theme=t;var sc=localStorage.getItem("nn-scene");if(/^(snow|globe|beach|world|mail|bins)$/.test(sc||""))document.documentElement.dataset.scene=sc;if(localStorage.getItem("nn-fun")==="0")delete document.documentElement.dataset.fun}catch(e){document.documentElement.dataset.theme="world"}`;

// A sample tapped before the page has woken is remembered. not lost (@adams. 17 Dec). The scan box runs it as soon as it can.
const EARLY_TAP = `addEventListener("click",function(e){if(window.__awake)return;var b=e.target.closest&&e.target.closest("[data-sample],[data-check]");if(!b)return;e.preventDefault();if(b.dataset.sample)window.__sample=b.dataset.sample;else window.__check=1},true)`;

export const metadata: Metadata = {
  // Link previews in Messages and social apps need full addresses for the picture (src/app/opengraph-image.jpg).
  metadataBase: new URL("https://check-twice.vercel.app"),
  openGraph: { type: "website", siteName: "Check Twice: Santa's Scam Desk", url: "/" },
  twitter: { card: "summary_large_image" },
  title: "Check Twice: Santa's Scam Desk. Scam text? Text the Elf",
  description: "Forward any weird text to Santa's Scam Desk. An Elf checks it twice and stamps it NAUGHTY or NICE in seconds. No app. No sign in.",
};

export const viewport: Viewport = { themeColor: "#0b2a20", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU" data-theme="world" data-fun="1" suppressHydrationWarning className={`${fraunces.variable} ${nunito.variable} ${fredoka.variable} ${baloo.variable} ${mplus.variable} h-full antialiased`}>
      <head>
        {/* Dark green before the styles arrive: a framed preview showed plain white (@wenfeng. 17 Dec). */}
        <style dangerouslySetInnerHTML={{ __html: "html{background:#0b2a20}" }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: EARLY_TAP }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        {/* An instant cover: plain HTML and CSS, so a preview never shows a white or blank card while the scripts load
            (Bella. 20 Dec). It fades by itself after the page is ready, and after four seconds whatever happens. */}
        <div id="cover" aria-hidden className="page-cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/web/elf-detective.webp" alt="" width={110} height={149} className="page-cover-elf" />
          <b className="page-cover-title">Check Twice</b>
          <span className="page-cover-sub">Santa&apos;s Scam Desk</span>
        </div>
        <div aria-hidden className="theme-sky" />
        <div aria-hidden className="status-shade" />
        <Snow />
        <EmbedFlag />
        <Suspense fallback={null}>
          <OpenOnJump />
        </Suspense>
        <div className="relative z-10 flex flex-1 flex-col pb-24">{children}</div>
        {/* On every page: ask the five Elf agents (v3.16.3). */}
        <AskElf sms={SMS_LINK} />
        {/* Merry Shipmas visitor count: a random id kept in this browser, the project id and "web". No message text, no phone number. */}
        <VisitBeacon />
        <Script src="https://app.merryshipmas.com/u.js" data-project={MS_PROJECT_ID} strategy="afterInteractive" />
      </body>
    </html>
  );
}
