// Standards-based Web Push, implemented from the RFCs directly with Web
// Crypto (available in Workers) — no Node-only `web-push` package needed:
//   RFC 8291  — message encryption ("aes128gcm")
//   RFC 8188  — the aes128gcm content-encoding framing
//   RFC 8292  — VAPID (the Authorization header that identifies the sender)
import { base64urlDecode, base64urlEncode, concatBytes } from "./base64"

export interface PushSubscription {
  endpoint: string
  p256dh: string
  auth: string
}

export interface VapidKeys {
  publicKey: string
  privateKey: string
  subject: string
}

const TEXT_ENCODER = new TextEncoder()

async function hmacSha256(key: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  const cryptoKey = await crypto.subtle.importKey("raw", key as BufferSource, { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, data as BufferSource)
  return new Uint8Array(sig)
}

/** RFC 5869 HKDF-Expand, single call sized for our (always ≤32 byte) needs. */
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, length: number): Promise<Uint8Array> {
  const prk = await hmacSha256(salt, ikm)
  const block = await hmacSha256(prk, concatBytes(info, new Uint8Array([1])))
  return block.slice(0, length)
}

async function signVapidJwt(vapid: VapidKeys, audience: string): Promise<string> {
  const header = base64urlEncode(TEXT_ENCODER.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })))
  const exp = Math.floor(Date.now() / 1000) + 12 * 60 * 60
  const payload = base64urlEncode(
    TEXT_ENCODER.encode(JSON.stringify({ aud: audience, exp, sub: vapid.subject })),
  )
  const signingInput = `${header}.${payload}`

  const pub = base64urlDecode(vapid.publicKey) // 65 bytes: 0x04 || X(32) || Y(32)
  const jwk: JsonWebKey = {
    kty: "EC",
    crv: "P-256",
    x: base64urlEncode(pub.slice(1, 33)),
    y: base64urlEncode(pub.slice(33, 65)),
    d: vapid.privateKey,
    ext: true,
  }
  // Cast needed: the Workers-types SubtleCrypto overload for "jwk" doesn't
  // always resolve cleanly against TS's structural JsonWebKey type; the
  // runtime (and MDN-documented) behavior is unaffected by this assertion.
  const key = await crypto.subtle.importKey("jwk", jwk as unknown as BufferSource, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"])
  // Web Crypto's ECDSA signature is already raw r||s (64 bytes) — exactly
  // what JWS ES256 wants, no ASN.1/DER conversion needed.
  const signature = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, TEXT_ENCODER.encode(signingInput))
  return `${signingInput}.${base64urlEncode(signature)}`
}

export async function encryptPayload(sub: PushSubscription, payload: Uint8Array) {
  const uaPublicKeyBytes = base64urlDecode(sub.p256dh)
  const authSecret = base64urlDecode(sub.auth)

  const uaPublicKey = await crypto.subtle.importKey(
    "raw",
    uaPublicKeyBytes as BufferSource,
    { name: "ECDH", namedCurve: "P-256" },
    true,
    [],
  )
  const ephemeral = (await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, [
    "deriveBits",
  ])) as CryptoKeyPair
  const asPublicKeyBytes = new Uint8Array((await crypto.subtle.exportKey("raw", ephemeral.publicKey)) as ArrayBuffer)

  const sharedSecret = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: "ECDH", public: uaPublicKey } as unknown as SubtleCryptoDeriveKeyAlgorithm,
      ephemeral.privateKey,
      256,
    ),
  )

  // RFC 8291 §3.4 — combine the ECDH secret with the subscription's auth
  // secret to get the IKM for the actual content keys.
  const keyInfo = concatBytes(TEXT_ENCODER.encode("WebPush: info\0"), uaPublicKeyBytes, asPublicKeyBytes)
  const ikm = await hkdf(authSecret, sharedSecret, keyInfo, 32)

  const salt = crypto.getRandomValues(new Uint8Array(16))
  const cek = await hkdf(salt, ikm, TEXT_ENCODER.encode("Content-Encoding: aes128gcm\0"), 16)
  const nonce = await hkdf(salt, ikm, TEXT_ENCODER.encode("Content-Encoding: nonce\0"), 12)

  const cekKey = await crypto.subtle.importKey("raw", cek as BufferSource, { name: "AES-GCM" }, false, ["encrypt"])
  // RFC 8188 record: plaintext + a single 0x02 byte marking it as the last
  // (and only) record — we never split messages across multiple records.
  const recordPlaintext = concatBytes(payload, new Uint8Array([2]))
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce as BufferSource }, cekKey, recordPlaintext as BufferSource),
  )

  const recordSize = new Uint8Array(4)
  new DataView(recordSize.buffer).setUint32(0, 4096) // generic single-record size, matches common implementations
  const keyIdLength = new Uint8Array([asPublicKeyBytes.length])
  const header = concatBytes(salt, recordSize, keyIdLength, asPublicKeyBytes)

  return concatBytes(header, ciphertext)
}

export async function sendWebPush(
  sub: PushSubscription,
  vapid: VapidKeys,
  payload: { title: string; body: string; tag: string },
): Promise<{ ok: boolean; status: number; expired: boolean }> {
  const audience = new URL(sub.endpoint).origin
  const [jwt, body] = await Promise.all([
    signVapidJwt(vapid, audience),
    encryptPayload(sub, TEXT_ENCODER.encode(JSON.stringify(payload))),
  ])

  const res = await fetch(sub.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Encoding": "aes128gcm",
      TTL: "86400",
      Authorization: `vapid t=${jwt}, k=${vapid.publicKey}`,
    },
    body: body as BodyInit,
  })
  // 404/410 from the push service means the subscription is dead (user
  // uninstalled, cleared data, etc.) — the caller should stop using it.
  return { ok: res.ok, status: res.status, expired: res.status === 404 || res.status === 410 }
}
