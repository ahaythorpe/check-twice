import pkg from "../../../../package.json";

export function GET() {
  return Response.json({ ok: true, service: "check-twice", version: pkg.version }, { status: 200 });
}
