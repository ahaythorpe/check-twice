import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Snow } from "@/components/Snow";
import "./globals.css";

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], weight: ["600", "800"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Check Twice: don't click it, text it",
  description: "Text any weird message to Check Twice and get a plain-English scam check back in seconds. No app, no login.",
};

export const viewport: Viewport = { themeColor: "#0b2a20" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU" className={`${fraunces.variable} ${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Snow />
        <div className="relative z-10 flex flex-1 flex-col">{children}</div>
      </body>
    </html>
  );
}
