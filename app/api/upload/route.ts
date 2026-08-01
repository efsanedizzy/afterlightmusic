import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { insertTrack } from "../../../lib/db";
import { getSession } from "../../../lib/session";

const MAX_FILE_SIZE = 30 * 1024 * 1024;
const ALLOWED_TYPES = [
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/mp4",
  "audio/x-m4a",
  "audio/aac",
  "audio/flac",
];

type UploadMetadata = { title: string; artist: string };

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as HandleUploadBody;
    const response = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        const session = await getSession();
        if (!session) throw new Error("Müzik yüklemek için Aptos cüzdanınla giriş yapmalısın.");
        const metadata = JSON.parse(clientPayload ?? "{}") as Partial<UploadMetadata>;
        const title = metadata.title?.trim();
        const artist = metadata.artist?.trim();
        if (!title || !artist || title.length > 80 || artist.length > 80) {
          throw new Error("Geçerli parça ve sanatçı bilgisi gerekli.");
        }
        return {
          allowedContentTypes: ALLOWED_TYPES,
          maximumSizeInBytes: MAX_FILE_SIZE,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ title, artist, walletAddress: session.address }),
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        const metadata = JSON.parse(tokenPayload ?? "{}") as UploadMetadata & { walletAddress: string };
        await insertTrack({
          title: metadata.title,
          artist: metadata.artist,
          url: blob.url,
          pathname: blob.pathname,
          mimeType: blob.contentType ?? "audio/mpeg",
          walletAddress: metadata.walletAddress,
        });
      },
    });
    return Response.json(response);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Yükleme başlatılamadı." },
      { status: 400 },
    );
  }
}
