import { VisitBeacon } from "@/components/VisitBeacon";
import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import Script from "next/script";
import { Snow } from "@/components/Snow";
import { MS_PROJECT_ID } from "@/lib/track";
import "./globals.css";

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Naughty or Nice? · Santa's Scam Desk: don't click it, text it",
  description: "Forward any weird text to Santa's Scam Desk. An Elf checks it twice and stamps it NAUGHTY or NICE in seconds. No app. No login.",
};

export const viewport: Viewport = { themeColor: "#0b2a20", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU" className={`${fraunces.variable} ${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <div aria-hidden className="status-shade" />
        <Snow />
        <div className="relative z-10 flex flex-1 flex-col">{children}</div>
        {/* Merry Shipmas visitor count: a random id kept in this browser, the project id and "web". No message text, no phone number. */}
        <VisitBeacon />
        <Script src="https://app.merryshipmas.com/u.js" data-project={MS_PROJECT_ID} strategy="afterInteractive" />
      </body>
    </html>
  );
}
