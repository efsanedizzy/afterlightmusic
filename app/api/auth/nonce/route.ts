import { generateNonce, type AptosSignInInput } from "@aptos-labs/siwa";
import { cookies, headers } from "next/headers";
import { NONCE_COOKIE } from "../../../../lib/session";

export async function GET() {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const nonce = generateNonce();
  const issuedAt = new Date();
  const input: AptosSignInInput = {
    domain: host,
    uri: `${protocol}://${host}`,
    nonce,
    statement: "Sign in to Afterlight Music to upload tracks from this Aptos account.",
    chainId: "aptos:mainnet",
    issuedAt: issuedAt.toISOString(),
    expirationTime: new Date(issuedAt.getTime() + 5 * 60 * 1000).toISOString(),
  };
  (await cookies()).set(NONCE_COOKIE, nonce, { httpOnly: true, secure: protocol === "https", sameSite: "lax", path: "/", maxAge: 300 });
  return Response.json({ input });
}
