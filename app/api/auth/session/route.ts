import { clearSession, getSession } from "../../../../lib/session";

export async function GET() {
  const session = await getSession();
  return Response.json({ address: session?.address ?? null });
}

export async function DELETE() {
  await clearSession();
  return Response.json({ ok: true });
}
