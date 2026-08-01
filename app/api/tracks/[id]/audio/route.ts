import { getTrackUrl } from "../../../../../lib/db";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const url = await getTrackUrl(id);
  if (!url) return new Response("Not found", { status: 404 });
  return Response.redirect(url, 307);
}
