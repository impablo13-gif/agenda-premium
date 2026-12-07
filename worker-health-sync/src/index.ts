// Receives daily activity/sleep metrics pushed from an iPhone Shortcut (via
// HealthKit) and writes them into the real AUREL user's Firestore doc. Auth
// is split in two layers: a shared secret gates who may call this endpoint
// at all, and a dedicated, narrowly-scoped Firebase Auth account (see
// ../../firestore.rules, isHealthSyncWorker()) is what actually performs the
// Firestore write — mirrors ../worker's isReminderWorker() pattern.

export interface Env {
  FIREBASE_API_KEY: string
  FIREBASE_PROJECT_ID: string
  WORKER_FIREBASE_EMAIL: string
  WORKER_FIREBASE_PASSWORD: string
  SYNC_SECRET: string
}

type FieldValue = { integerValue: string } | { doubleValue: number } | { stringValue: string }

const INT_FIELDS = new Set(["steps", "activeEnergyKcal", "restingHeartRate", "avgHeartRate"])
const FLOAT_FIELDS = new Set(["sleepHours"])
const STRING_FIELDS = new Set(["sleepStart", "sleepEnd", "source"])
const ALLOWED_FIELDS = new Set([...INT_FIELDS, ...FLOAT_FIELDS, ...STRING_FIELDS])

const UID_RE = /^[A-Za-z0-9]{10,128}$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function encodeField(key: string, value: unknown): FieldValue {
  if (INT_FIELDS.has(key) || FLOAT_FIELDS.has(key)) {
    if (typeof value !== "number" || !Number.isFinite(value)) throw new Error(`${key} must be a number`)
    return INT_FIELDS.has(key) ? { integerValue: String(Math.round(value)) } : { doubleValue: value }
  }
  if (typeof value !== "string" || !value) throw new Error(`${key} must be a non-empty string`)
  return { stringValue: value }
}

async function signIn(env: Env): Promise<string> {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${env.FIREBASE_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: env.WORKER_FIREBASE_EMAIL,
        password: env.WORKER_FIREBASE_PASSWORD,
        returnSecureToken: true,
      }),
    },
  )
  if (!res.ok) throw new Error(`Worker sign-in failed: ${res.status} ${await res.text()}`)
  const data = (await res.json()) as { idToken: string }
  return data.idToken
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 })
    if (request.headers.get("Authorization") !== `Bearer ${env.SYNC_SECRET}`) {
      return new Response("Unauthorized", { status: 401 })
    }

    let body: { uid?: unknown; date?: unknown; fields?: unknown }
    try {
      body = await request.json()
    } catch {
      return new Response("Invalid JSON", { status: 400 })
    }

    const { uid, date, fields } = body
    if (typeof uid !== "string" || !UID_RE.test(uid)) return new Response("Invalid uid", { status: 400 })
    if (typeof date !== "string" || !DATE_RE.test(date)) {
      return new Response("Invalid date (expected YYYY-MM-DD)", { status: 400 })
    }
    if (!fields || typeof fields !== "object" || Array.isArray(fields)) {
      return new Response("Missing fields", { status: 400 })
    }

    const entries = Object.entries(fields as Record<string, unknown>)
    if (entries.length === 0) return new Response("Empty fields", { status: 400 })
    if (!entries.every(([k]) => ALLOWED_FIELDS.has(k))) {
      return new Response(`Unknown field — allowed: ${[...ALLOWED_FIELDS].join(", ")}`, { status: 400 })
    }

    let encoded: Record<string, FieldValue>
    try {
      encoded = Object.fromEntries(entries.map(([k, v]) => [k, encodeField(k, v)]))
    } catch (err) {
      return new Response((err as Error).message, { status: 400 })
    }

    let idToken: string
    try {
      idToken = await signIn(env)
    } catch (err) {
      console.error("Sign-in failed:", err)
      return new Response("Upstream auth error", { status: 502 })
    }

    const url = new URL(
      `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents/users/${uid}/healthMetrics/${date}`,
    )
    for (const key of Object.keys(encoded)) url.searchParams.append("updateMask.fieldPaths", key)

    const res = await fetch(url, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${idToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ fields: encoded }),
    })
    if (!res.ok) {
      console.error("Firestore patch failed:", res.status, await res.text())
      return new Response("Firestore write failed", { status: 502 })
    }

    return new Response("OK", { status: 200 })
  },
} satisfies ExportedHandler<Env>
