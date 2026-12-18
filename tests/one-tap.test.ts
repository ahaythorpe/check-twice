// A builder (18 Dec): "shorten the flow: one paste, one verdict, or a share-sheet entry so forwarding is a single tap."
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import { GET, POST } from "@/app/share-target/route";
import { MESSAGE_MAX } from "@/lib/limits";
import { sharedMessage, shouldAutoCheck } from "@/lib/one-tap";

const form = (fields: Record<string, string>) => {
  const body = new URLSearchParams(fields);
  return new Request("https://check-twice.vercel.app/share-target", { method: "POST", body, headers: { "content-type": "application/x-www-form-urlencoded" } });
};

describe("one paste. one verdict", () => {
  it("checks a whole message pasted into an empty box and nothing smaller", () => {
    expect(shouldAutoCheck("AusPost: your parcel is on hold. Pay a fee at auspost-fee.help/pay")).toBe(true);
    expect(shouldAutoCheck("hello")).toBe(false);
    expect(shouldAutoCheck("a-very-long-single-word-with-no-spaces-at-all")).toBe(false);
    expect(shouldAutoCheck("AusPost: your parcel is on hold. Pay a fee now", "something already typed")).toBe(false);
  });
  it("is wired into the phone box and a button reads the clipboard", () => {
    expect(readFileSync("src/components/ElfChat.tsx", "utf8")).toContain("onPaste");
    const home = readFileSync("src/components/HomeCheck.tsx", "utf8");
    expect(home).toContain("data-paste-check");
    expect(home).toContain("navigator.clipboard.readText()");
  });
});

describe("the share sheet", () => {
  it("is in the manifest as a POST so the message is never in an address", () => {
    const t = manifest().share_target!;
    expect(t.action).toBe("/share-target");
    expect(t.method).toBe("POST");
    expect(t.params).toMatchObject({ text: "text", url: "url" });
    for (const i of manifest().icons ?? []) expect(existsSync(`public${i.src}`)).toBe(true);
    expect(existsSync("public/sw.js")).toBe(true);
  });
  it("joins shared words and a link and clips to the longest message we take", () => {
    expect(sharedMessage({ text: "Pay a fee", url: "https://x.example/pay" })).toBe("Pay a fee\nhttps://x.example/pay");
    expect(sharedMessage({ url: "https://x.example/pay" })).toBe("https://x.example/pay");
    expect(sharedMessage({ text: "a".repeat(MESSAGE_MAX + 50) })).toHaveLength(MESSAGE_MAX);
    expect(sharedMessage({ text: 5 as unknown, url: null })).toBe("");
  });
  it("keeps the shared message in this tab and sends the person to the check", async () => {
    const res = await POST(form({ text: "Your parcel is on hold, pay a fee" }));
    const html = await res.text();
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(html).toContain('sessionStorage.setItem("nn-shared","Your parcel is on hold, pay a fee")');
    expect(html).toContain('location.replace("/#scan-top")');
  });
  it("cannot be used to run a script", async () => {
    const html = await (await POST(form({ text: '</script><script>alert(1)</script>' }))).text();
    expect(html).not.toContain("</script><script>alert");
    expect(html).toContain("\\u003c/script>");
  });
  it("opens the check on a plain visit", () => {
    const res = GET();
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("/");
  });
  it("is picked up on Home and checked, as the same plain words the route stored", async () => {
    const home = readFileSync("src/components/HomeCheck.tsx", "utf8");
    expect(home).toContain('sessionStorage.getItem("nn-shared")');
    expect(home).not.toMatch(/JSON\.parse\(raw\)/); // the route stores plain words. reading them as JSON threw and dropped the message
    // run the page's own script the way a browser would and read back what Home will read
    const html = await (await POST(form({ text: "Your parcel is on hold, pay a fee" }))).text();
    const stored: Record<string, string> = {};
    new Function("sessionStorage", "location", html.match(/<script>([\s\S]*)<\/script>/)![1])({ setItem: (k: string, v: string) => (stored[k] = v) }, { replace: () => {} });
    expect(stored["nn-shared"]).toBe("Your parcel is on hold, pay a fee");
  });
});
