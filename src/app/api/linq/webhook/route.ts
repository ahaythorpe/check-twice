// Linq inbound-message webhook. Verify, dedupe, answer 200 fast, reply after.
import { after } from "next/server";
import { processWebhook } from "@/lib/webhook";

export async function POST(request: Request) {
  const { status, body } = await processWebhook(await request.text(), request.headers, (task) => after(task));
  return Response.json(body, { status });
}
