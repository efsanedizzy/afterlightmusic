import { cookies } from "next/headers";

const SESSION_COOKIE = "afterlight_session";
export const NONCE_COOKIE = "afterlight_nonce";
const encoder = new TextEncoder();

type SessionPayload = { address: string; exp: number };

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET en az 32 karakter olmalı.");
  return value;
}

function toBase64Url(value: Uint8Array | string) {
  const bytes = typeof value === "string" ? encoder.encode(value) : value;
  return Buffer.from(bytes).toString("base64url");
}

async function signature(value: string) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toBase64Url(new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(value))));
}

export async function createSession(address: string) {
  const payload = toBase64Url(JSON.stringify({ address, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 } satisfies SessionPayload));
  const value = `${payload}.${await signature(payload)}`;
  const store = await cookies();
  store.set(SESSION_COOKIE, value, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 7 * 24 * 60 * 60 });
}

export async function getSession(): Promise<SessionPayload | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!value) return null;
  const [payload, suppliedSignature] = value.split(".");
  if (!payload || !suppliedSignature || suppliedSignature !== await signature(payload)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionPayload;
    return parsed.address && parsed.exp > Date.now() ? parsed : null;
  } catch { return null; }
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}
