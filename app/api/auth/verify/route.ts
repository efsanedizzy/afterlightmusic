import { deserializeSignInOutput, verifySignInMessage, verifySignInSignature, type SerializedAptosSignInOutput } from "@aptos-labs/siwa";
import { cookies, headers } from "next/headers";
import { createSession, NONCE_COOKIE } from "../../../../lib/session";

export async function POST(request: Request) {
  try {
    const { output } = await request.json() as { output: SerializedAptosSignInOutput };
    const nonce = (await cookies()).get(NONCE_COOKIE)?.value;
    if (!nonce) return Response.json({ error: "Giriş isteğinin süresi doldu." }, { status: 401 });
    const deserialized = await deserializeSignInOutput(output);
    const requestHeaders = await headers();
    const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
    const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
    const messageCheck = await verifySignInMessage({
      publicKey: deserialized.publicKey,
      input: deserialized.input,
      expected: {
        domain: host,
        uri: `${protocol}://${host}`,
        nonce,
        statement: "Sign in to Afterlight Music to upload tracks from this Aptos account.",
        chainId: "aptos:mainnet",
      },
    });
    const signatureCheck = await verifySignInSignature(deserialized);
    if (!messageCheck.valid || !signatureCheck.valid) return Response.json({ error: "Cüzdan imzası doğrulanamadı." }, { status: 401 });
    await createSession(deserialized.input.address);
    (await cookies()).delete(NONCE_COOKIE);
    return Response.json({ address: deserialized.input.address });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Giriş doğrulanamadı." }, { status: 400 });
  }
}
