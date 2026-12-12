// Linq inbound-message webhook. Signature check and handling come later.
export async function POST() {
  return Response.json({ received: true }, { status: 200 });
}
