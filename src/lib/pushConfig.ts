// The VAPID *public* key from Firebase Console → Project settings →
// Cloud Messaging → Web Push certificates → "Generate key pair".
// This is safe to ship in client code — it is a public key, not a secret.
// Push notifications stay disabled (Settings shows this explicitly) until
// this is filled in.
export const VAPID_PUBLIC_KEY = ""
