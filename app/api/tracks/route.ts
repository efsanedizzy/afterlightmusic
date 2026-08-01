import { getTracks } from "../../../lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const tracks = await getTracks();
    return Response.json({ tracks }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Parçalar alınamadı.", tracks: [] },
      { status: 500 },
    );
  }
}
