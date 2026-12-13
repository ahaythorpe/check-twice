// The picture card for a report link: the wax seal, the verdict and the villain.
// iMessage and other apps show this instead of a bare web address.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { LABELS } from "@/lib/brain";
import { getResult } from "@/lib/store";

export const alt = "Naughty or Nice? The Elf's verdict on a message";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LOOK = {
  NAUGHTY: { word: "NAUGHTY", line: "This is a scam. Don't click, don't pay.", colour: "#C8102E" },
  NOT_SURE: { word: "NOT SURE", line: "Can't tell. If in doubt, don't.", colour: "#E0A100" },
  NICE: { word: "NICE", line: "No red flags found.", colour: "#1E8E5A" },
} as const;

// One literal path each, so the files are bundled with the function.
const sealFile = (verdict: keyof typeof LOOK) =>
  verdict === "NAUGHTY" ? readFile(join(process.cwd(), "public/art/chat/seal-naughty.png")) : verdict === "NICE" ? readFile(join(process.cwd(), "public/art/chat/seal-nice.png")) : readFile(join(process.cwd(), "public/art/chat/seal-not-sure.png"));

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const stored = await getResult(id);
  const verdict = stored?.result.verdict ?? "NOT_SURE";
  const look = LOOK[verdict];
  const seal = `data:image/png;base64,${(await sealFile(verdict)).toString("base64")}`;
  const what = stored && stored.result.scam_type !== "none" ? LABELS[stored.result.scam_type] : undefined;
  const villain = stored?.result.villain?.trick;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "#0B2A20", color: "#FAF7F2", padding: 60, fontFamily: "sans-serif" }}>
        <img src={seal} width={420} height={420} alt="" />
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 50, flex: 1 }}>
          <div style={{ fontSize: 30, color: "#F2C14E", letterSpacing: 6 }}>NAUGHTY OR NICE?</div>
          <div style={{ fontSize: 110, fontWeight: 800, color: look.colour, lineHeight: 1.05, marginTop: 8, textShadow: "0 0 2px #FAF7F2" }}>{stored ? look.word : "REPORT"}</div>
          <div style={{ fontSize: 40, marginTop: 10 }}>{stored ? look.line : "The Elf checks it twice."}</div>
          {what && <div style={{ fontSize: 34, marginTop: 18, color: "#F2C14E" }}>{villain ? `${villain}: ${what}` : what.charAt(0).toUpperCase() + what.slice(1)}</div>}
          <div style={{ fontSize: 26, marginTop: 28, opacity: 0.85 }}>Tap for the warning signs and one-tap buttons</div>
        </div>
      </div>
    ),
    size,
  );
}
