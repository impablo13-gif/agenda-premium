// Standalone correctness check for the RFC 8291 implementation in
// webpush.ts, run with `npx tsx src/__crypto_test.ts`. Not part of the
// deployed Worker — this file is for local verification only and is
// gitignored (see ../.gitignore webpush test exclusion... actually no
// exclusion needed, it's harmless to keep, but it never runs in prod).
import { encryptPayload, type PushSubscription } from "./webpush"
import { base64urlEncode } from "./base64"

async function hmacSha256(key: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  const cryptoKey = await crypto.subtle.importKey("raw", key as BufferSource, { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, data as BufferSource)
  return new Uint8Array(sig)
}

function concat(...parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((n, p) => n + p.length, 0)
  const out = new Uint8Array(total)
  let o = 0
  for (const p of parts) {
    out.set(p, o)
    o += p.length
  }
  return out
}

async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, length: number): Promise<Uint8Array> {
  const prk = await hmacSha256(salt, ikm)
  const block = await hmacSha256(prk, concat(info, new Uint8Array([1])))
  return block.slice(0, length)
}

/** The RECEIVER side of RFC 8291 — what a real browser does internally
 * after a push arrives, reimplemented here (independently of webpush.ts's
 * sender-side code) so this test can't just be "the same bug on both
 * sides cancelling out". */
async function decrypt(uaPrivateKey: CryptoKey, uaPublicKeyBytes: Uint8Array, authSecret: Uint8Array, body: Uint8Array) {
  const salt = body.slice(0, 16)
  const keyIdLen = body[20]
  const asPublicKeyBytes = body.slice(21, 21 + keyIdLen)
  const ciphertext = body.slice(21 + keyIdLen)

  const asPublicKey = await crypto.subtle.importKey("raw", asPublicKeyBytes as BufferSource, { name: "ECDH", namedCurve: "P-256" }, true, [])
  const sharedSecret = new Uint8Array(
    await crypto.subtle.deriveBits({ name: "ECDH", public: asPublicKey } as unknown as SubtleCryptoDeriveKeyAlgorithm, uaPrivateKey, 256),
  )

  const keyInfo = concat(new TextEncoder().encode("WebPush: info\0"), uaPublicKeyBytes, asPublicKeyBytes)
  const ikm = await hkdf(authSecret, sharedSecret, keyInfo, 32)

  const cek = await hkdf(salt, ikm, new TextEncoder().encode("Content-Encoding: aes128gcm\0"), 16)
  const nonce = await hkdf(salt, ikm, new TextEncoder().encode("Content-Encoding: nonce\0"), 12)

  const cekKey = await crypto.subtle.importKey("raw", cek as BufferSource, { name: "AES-GCM" }, false, ["decrypt"])
  const plaintextWithDelimiter = new Uint8Array(
    await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonce as BufferSource }, cekKey, ciphertext as BufferSource),
  )
  // Strip the trailing 0x02 "last record" delimiter from RFC 8188.
  return plaintextWithDelimiter.slice(0, -1)
}

async function main() {
  // Simulate "the browser": generate the UA keypair + auth secret that
  // would normally come from pushManager.subscribe().
  const uaKeyPair = (await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, [
    "deriveBits",
  ])) as CryptoKeyPair
  const uaPublicKeyBytes = new Uint8Array((await crypto.subtle.exportKey("raw", uaKeyPair.publicKey)) as ArrayBuffer)
  const authSecret = crypto.getRandomValues(new Uint8Array(16))

  const sub: PushSubscription = {
    endpoint: "https://example.com/fake-endpoint",
    p256dh: base64urlEncode(uaPublicKeyBytes),
    auth: base64urlEncode(authSecret),
  }

  const plaintext = JSON.stringify({ title: "Test", body: "Si lees esto, el cifrado RFC 8291 es correcto.", tag: "crypto-test" })
  const encrypted = await encryptPayload(sub, new TextEncoder().encode(plaintext))

  const decrypted = await decrypt(uaKeyPair.privateKey, uaPublicKeyBytes, authSecret, encrypted)
  const decryptedText = new TextDecoder().decode(decrypted)

  if (decryptedText !== plaintext) {
    console.error("FAIL: round-trip mismatch")
    console.error("  sent:     ", plaintext)
    console.error("  received: ", decryptedText)
    process.exit(1)
  }
  console.log("PASS: RFC 8291 encrypt/decrypt round-trip matches byte-for-byte.")
  console.log("  payload:", decryptedText)
}

main().catch((err) => {
  console.error("FAIL:", err)
  process.exit(1)
})
