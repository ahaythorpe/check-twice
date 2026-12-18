// The phone's share sheet (a builder. 18 Dec). Where the browser lets a web app take shared text (Chrome on
// Android and on a computer, once Check Twice is installed), "Share" then "Check Twice" lands here. The text
// arrives in the body of a POST so it is never in an address. It goes into this tab's session storage and
// the person is taken to the check, which runs it at once. Nothing is stored on the server. iPhone Safari
// has no share target: there the Elf in iMessage takes a forward.
import { sharedMessage } from "@/lib/one-tap";

const page = (message: string) =>
  `<!doctype html><html lang="en-AU"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Checking it</title><body style="margin:0;background:#0b2a20;color:#fff;font:600 18px system-ui;display:grid;place-items:center;min-height:100vh;text-align:center"><p>Sending it to the Elf...</p><script>try{sessionStorage.setItem("nn-shared",${JSON.stringify(message).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ")})}catch(e){}location.replace("/#scan-top")</script></body></html>`;

export async function POST(request: Request) {
  let message = "";
  try {
    const form = await request.formData();
    message = sharedMessage({ title: form.get("title"), text: form.get("text"), url: form.get("url") });
  } catch {
    // a body we cannot read: just open the check
  }
  return new Response(page(message), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

export function GET() {
  return new Response(null, { status: 303, headers: { location: "/" } });
}
