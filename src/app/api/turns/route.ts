// Will become the redacted mirror of the last 5 conversation turns.
export function GET() {
  return Response.json({ turns: [] }, { status: 200 });
}
