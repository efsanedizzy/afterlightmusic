import { desc } from "drizzle-orm";
import { getDb } from "../../../db";
import { tracks } from "../../../db/schema";
import { getSitesEnv } from "../../../lib/runtime-env";

const MAX_FILE_SIZE = 30 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/ogg", "audio/mp4", "audio/x-m4a", "audio/aac", "audio/flac"]);

export async function GET() {
  try {
    const rows = await getDb().select({ id: tracks.id, title: tracks.title, artist: tracks.artist, mimeType: tracks.mimeType, size: tracks.size, createdAt: tracks.createdAt }).from(tracks).orderBy(desc(tracks.createdAt)).limit(50);
    return Response.json({ tracks: rows });
  } catch {
    return Response.json({ tracks: [] });
  }
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("audio");
    const title = String(form.get("title") ?? "").trim();
    const artist = String(form.get("artist") ?? "").trim();

    if (!(file instanceof File) || !title || !artist) return Response.json({ error: "Parça, sanatçı ve ses dosyası gerekli." }, { status: 400 });
    if (!ALLOWED_TYPES.has(file.type)) return Response.json({ error: "MP3, WAV, OGG, M4A, AAC veya FLAC yükleyebilirsin." }, { status: 400 });
    if (file.size > MAX_FILE_SIZE) return Response.json({ error: "Dosya en fazla 30 MB olabilir." }, { status: 400 });

    const id = crypto.randomUUID();
    const extension = file.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "").toLowerCase() || "audio";
    const objectKey = `tracks/${id}.${extension}`;
    const { BUCKET } = getSitesEnv();
    await BUCKET.put(objectKey, file.stream(), { httpMetadata: { contentType: file.type }, customMetadata: { title, artist } });
    try {
      const [track] = await getDb().insert(tracks).values({ id, title, artist, objectKey, mimeType: file.type, size: file.size }).returning();
      return Response.json({ track: { id: track.id, title: track.title, artist: track.artist, mimeType: track.mimeType, size: track.size, createdAt: track.createdAt } }, { status: 201 });
    } catch (error) {
      await BUCKET.delete(objectKey);
      throw error;
    }
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Yükleme başarısız oldu." }, { status: 500 });
  }
}
