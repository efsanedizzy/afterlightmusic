import { neon } from "@neondatabase/serverless";

export type StoredTrack = {
  id: string;
  title: string;
  artist: string;
  mimeType: string;
  size: number;
  createdAt: string;
  walletAddress: string | null;
};

function database() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL tanımlı değil.");
  return neon(process.env.DATABASE_URL);
}

async function ensureSchema() {
  const sql = database();
  await sql`
    CREATE TABLE IF NOT EXISTS tracks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title VARCHAR(80) NOT NULL,
      artist VARCHAR(80) NOT NULL,
      url TEXT NOT NULL,
      pathname TEXT NOT NULL,
      mime_type VARCHAR(100) NOT NULL,
      wallet_address VARCHAR(66),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE tracks ADD COLUMN IF NOT EXISTS wallet_address VARCHAR(66)`;
  return sql;
}

export async function getTracks(): Promise<StoredTrack[]> {
  const sql = await ensureSchema();
  const rows = await sql`
    SELECT id::text, title, artist, mime_type, wallet_address, created_at
    FROM tracks ORDER BY created_at DESC LIMIT 50
  `;
  return rows.map((row) => ({
    id: String(row.id),
    title: String(row.title),
    artist: String(row.artist),
    mimeType: String(row.mime_type),
    size: 0,
    createdAt: new Date(String(row.created_at)).toISOString(),
    walletAddress: row.wallet_address ? String(row.wallet_address) : null,
  }));
}

export async function insertTrack(track: { title: string; artist: string; url: string; pathname: string; mimeType: string; walletAddress: string }) {
  const sql = await ensureSchema();
  await sql`
    INSERT INTO tracks (title, artist, url, pathname, mime_type, wallet_address)
    VALUES (${track.title}, ${track.artist}, ${track.url}, ${track.pathname}, ${track.mimeType}, ${track.walletAddress})
  `;
}

export async function getTrackUrl(id: string) {
  const sql = await ensureSchema();
  const rows = await sql`SELECT url FROM tracks WHERE id::text = ${id} LIMIT 1`;
  return rows[0]?.url ? String(rows[0].url) : null;
}
