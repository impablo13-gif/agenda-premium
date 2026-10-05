// Standalone check that the VAPID JWT signing approach in webpush.ts
// (build a JWK from raw x/y/d bytes, sign ES256) produces a genuinely
// valid, independently-verifiable signature. Uses a throwaway keypair
// generated on the spot — never the project's real VAPID key. Run with
// `npx tsx src/__vapid_test.ts`. Not part of the deployed Worker.
import { base64urlDecode, base64urlEncode } from "./base64"

async function signWithJwk(pub: Uint8Array, d: string, signingInput: string): Promise<string> {
  const jwk: JsonWebKey = {
    kty: "EC",
    crv: "P-256",
    x: base64urlEncode(pub.slice(1, 33)),
    y: base64urlEncode(pub.slice(33, 65)),
    d,
    ext: true,
  }
  const key = await crypto.subtle.importKey("jwk", jwk as unknown as BufferSource, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"])
  const signature = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(signingInput))
  return base64urlEncode(signature)
}

async function main() {
  // A throwaway keypair — stands in for VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY
  // only for this test; it is generated fresh every run and discarded.
  const pair = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
    "sign",
    "verify",
  ])) as CryptoKeyPair
  const pubRaw = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer)
  const jwkPriv = (await crypto.subtle.exportKey("jwk", pair.privateKey)) as JsonWebKey
  const d = jwkPriv.d as string

  const header = base64urlEncode(new TextEncoder().encode(JSON.stringify({ typ: "JWT", alg: "ES256" })))
  const payload = base64urlEncode(
    new TextEncoder().encode(JSON.stringify({ aud: "https://fcm.googleapis.com", exp: Math.floor(Date.now() / 1000) + 3600 })),
  )
  const signingInput = `${header}.${payload}`

  // Exercises the exact same "JWK from raw x/y/d then ECDSA sign" path as
  // signVapidJwt() in webpush.ts.
  const sigB64 = await signWithJwk(pubRaw, d, signingInput)

  const verifyKey = await crypto.subtle.importKey("raw", pubRaw as BufferSource, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"])
  const valid = await crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    verifyKey,
    base64urlDecode(sigB64) as BufferSource,
    new TextEncoder().encode(signingInput) as BufferSource,
  )

  if (!valid) {
    console.error("FAIL: signature does not verify — the JWK-import/ES256-sign path is broken")
    process.exit(1)
  }
  console.log("PASS: ES256 JWT signing (JWK-from-raw-x/y/d, same path webpush.ts uses) verifies correctly.")
}

main().catch((err) => {
  console.error("FAIL:", err)
  process.exit(1)
})
