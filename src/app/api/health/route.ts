export function GET() {
  return Response.json({ ok: true, service: "check-twice" }, { status: 200 });
}
