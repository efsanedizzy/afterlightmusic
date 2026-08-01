import { eq } from "drizzle-orm";
import { getDb } from "../../../../../db";
import { tracks } from "../../../../../db/schema";
import { getSitesEnv } from "../../../../../lib/runtime-env";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const [track] = await getDb().select().from(tracks).where(eq(tracks.id, id)).limit(1);
  if (!track) return new Response("Not found", { status: 404 });
  const object = await getSitesEnv().BUCKET.get(track.objectKey);
  if (!object) return new Response("Not found", { status: 404 });
  return new Response(object.body, { headers: { "Content-Type": track.mimeType, "Content-Length": String(object.size), "Cache-Control": "public, max-age=3600", "Accept-Ranges": "bytes" } });
}
