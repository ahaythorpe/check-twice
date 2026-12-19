// Reads the words in a picture of a message. One path for every door: a photo
// sent in iMessage (Linq), a photo uploaded in the web chat and the scan box.
// Free by default: Tesseract runs on our own server with no key. If an AI key
// is set it is tried first because it copes better with messy photos.
// Nothing here logs the picture or the words in it.
import { tmpdir } from "node:os";
import { IMAGE_RE, MAX_IMAGE_CHARS, readScreenshot } from "./llm";

export const OCR_TIMEOUT_MS = 8000;
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MIN_CONFIDENCE = 45; // below this the "words" are noise from a photo with no text

// OCR breaks a sentence at the end of each line of the picture. Join them back.
export function tidy(text: string): string | undefined {
  const clean = text.replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/([^\n])\n(?!\n)/g, "$1 ").replace(/\n{2,}/g, "\n").trim().slice(0, 2000);
  return clean.replace(/[^a-z0-9]/gi, "").length >= 6 ? clean : undefined;
}

async function tesseract(bytes: Buffer, timeoutMs: number): Promise<string | undefined> {
  const { createWorker } = await import("tesseract.js");
  let worker: Awaited<ReturnType<typeof createWorker>> | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const read = (async () => {
      // errorHandler: without it a failed language download (CDN down or slow) is
      // thrown from tesseract's message listener as an uncaught exception, which
      // can take the whole server instance down mid-reply (found 19 Dec).
      worker = await createWorker("eng", 1, { cachePath: tmpdir(), errorHandler: () => undefined });
      const { data } = await worker.recognize(bytes);
      return data.confidence >= MIN_CONFIDENCE ? tidy(data.text) : undefined;
    })();
    const late = new Promise<undefined>((done) => (timer = setTimeout(() => done(undefined), timeoutMs)));
    return await Promise.race([read, late]);
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
    void worker?.terminate().catch(() => undefined);
  }
}

// bytes: the picture itself. Never throws. Undefined means "could not read it".
export async function readImage(bytes: Buffer, mime = "image/jpeg", timeoutMs = OCR_TIMEOUT_MS): Promise<string | undefined> {
  if (!bytes.length || bytes.length > MAX_IMAGE_BYTES) return undefined;
  const started = Date.now();
  if (process.env.OPENAI_API_KEY) {
    const dataUrl = `data:${mime};base64,${bytes.toString("base64")}`;
    const ai = dataUrl.length <= MAX_IMAGE_CHARS ? await readScreenshot(dataUrl, Math.min(timeoutMs, 6000)) : undefined;
    if (ai) return ai;
  }
  const left = timeoutMs - (Date.now() - started);
  return left > 500 ? tesseract(bytes, left) : undefined;
}

// A data URL from the browser (scan box or web chat upload).
export async function readDataUrl(dataUrl: string, timeoutMs = OCR_TIMEOUT_MS): Promise<string | undefined> {
  if (dataUrl.length > MAX_IMAGE_CHARS || !IMAGE_RE.test(dataUrl)) return undefined;
  const comma = dataUrl.indexOf(",");
  const mime = dataUrl.slice(5, dataUrl.indexOf(";"));
  return readImage(Buffer.from(dataUrl.slice(comma + 1), "base64"), mime, timeoutMs);
}
