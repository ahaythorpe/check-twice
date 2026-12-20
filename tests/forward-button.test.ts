// Bella. 20 Dec: can there be a direct forward button (in Step by step help).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { forwardLink } from "@/components/AskElfPanel";

describe("the direct forward to the Elf", () => {
  const sms = "sms:+16505319005?&body=START";
  it("opens Messages to the Elf with no text when there is no message yet", () => {
    expect(forwardLink(sms)).toBe("sms:+16505319005");
  });
  it("carries the message ready to send, and never START", () => {
    const link = forwardLink(sms, "Hi Mum, new number. Can you pay a bill? usps-fee.com/pay");
    expect(link.startsWith("sms:+16505319005?&body=")).toBe(true);
    expect(decodeURIComponent(link.split("body=")[1])).toBe("Hi Mum, new number. Can you pay a bill? usps-fee.com/pay");
    expect(link).not.toContain("START");
  });
  it("cuts a very long message", () => {
    expect(decodeURIComponent(forwardLink(sms, "a".repeat(2000)).split("body=")[1]).length).toBe(600);
  });
  it("is a solid button in the panel under the Text the Elf button", () => {
    const p = readFileSync("src/components/AskElfPanel.tsx", "utf8");
    expect(p.indexOf("data-panel-forward")).toBeGreaterThan(p.indexOf("data-panel-imessage"));
    expect(p).toContain("bg-[#0b3f8a]");
  });
});

describe("the mail room is only through the Elf helper", () => {
  it("says so on Home and in the helper", () => {
    expect(readFileSync("src/app/page.tsx", "utf8")).toContain("It plays while the Elf helper checks on the web. In iMessage the Elf replies by text.");
    expect(readFileSync("src/components/AskElfPanel.tsx", "utf8")).toContain("In iMessage the Elf replies by text.");
  });
});
