import { getFirestoreIdToken, type FirebaseAuthEnv } from "./firebase-auth"
import { Firestore } from "./firestore"
import { sendWebPush, type PushSubscription } from "./webpush"

export interface Env extends FirebaseAuthEnv {
  VAPID_PUBLIC_KEY: string
  VAPID_PRIVATE_KEY: string
  VAPID_SUBJECT: string
  /** Comma-separated uids to check. The worker's Firestore access is scoped
   * per-uid by security rules, and it has no permission to list all users
   * (that's a deliberate boundary — see worker/README.md), so this is the
   * explicit allow-list instead of auto-discovery. */
  USER_IDS: string
}

const STALE_AFTER_MS = 60 * 60 * 1000

interface TaskDoc {
  title?: string
  done?: boolean
  recurrence?: unknown
  reminderAt?: string | null
  reminderPushed?: boolean
  upcomingReminders?: string[]
}

interface EventDoc {
  title?: string
  allDay?: boolean
  start?: string
  recurrence?: unknown
  reminderPushed?: boolean
  upcomingReminders?: string[]
}

async function run(env: Env): Promise<{ checked: number; sent: number }> {
  const idToken = await getFirestoreIdToken(env)
  const fs = new Firestore(env.FIREBASE_PROJECT_ID, idToken)
  const vapid = { publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY, subject: env.VAPID_SUBJECT }

  const now = Date.now()
  const isDue = (iso: string | null | undefined) => {
    if (!iso) return false
    const t = new Date(iso).getTime()
    return t <= now && t > now - STALE_AFTER_MS
  }
  const isStale = (iso: string | null | undefined) => !!iso && new Date(iso).getTime() <= now - STALE_AFTER_MS

  const uids = env.USER_IDS.split(",").map((s) => s.trim()).filter(Boolean)
  let checked = 0
  let sent = 0

  for (const uid of uids) {
    const subDocs = await fs.listCollection(`users/${uid}/pushSubscriptions`)
    const subs: PushSubscription[] = subDocs
      .map((d) => d.fields as Partial<PushSubscription>)
      .filter((s): s is PushSubscription => Boolean(s.endpoint && s.p256dh && s.auth))
    if (subs.length === 0) continue

    // A recurring item has no single due instant — instead it carries a
    // precomputed lookahead list (written by the client, which knows the
    // user's timezone; this worker deliberately doesn't try to guess it —
    // see worker/README.md). Fire every due entry, drop fired/stale ones,
    // keep the rest.
    async function sweepRecurring(path: string, list: string[], title: string): Promise<void> {
      const remaining: string[] = []
      for (const iso of list) {
        if (isStale(iso)) continue
        if (isDue(iso)) {
          for (const sub of subs) {
            await sendWebPush(sub, vapid, { title, body: "Toca para verla en tu agenda.", tag: path })
            sent++
          }
          continue
        }
        remaining.push(iso)
      }
      if (remaining.length !== list.length) {
        await fs.patchFields(path, { upcomingReminders: remaining })
      }
    }

    const tasks = await fs.listCollection(`users/${uid}/tasks`)
    for (const doc of tasks) {
      const t = doc.fields as TaskDoc
      checked++
      if (t.done) continue

      if (t.recurrence) {
        if (t.upcomingReminders?.length) await sweepRecurring(doc.path, t.upcomingReminders, t.title ?? "Tarea pendiente")
        continue
      }

      if (t.reminderPushed) continue
      if (isStale(t.reminderAt)) {
        await fs.patchFields(doc.path, { reminderPushed: true })
        continue
      }
      if (!isDue(t.reminderAt)) continue

      for (const sub of subs) {
        await sendWebPush(sub, vapid, { title: t.title ?? "Tarea pendiente", body: "Toca para verla en tu agenda.", tag: doc.id })
        sent++
      }
      await fs.patchFields(doc.path, { reminderPushed: true })
    }

    const events = await fs.listCollection(`users/${uid}/events`)
    for (const doc of events) {
      const e = doc.fields as EventDoc
      checked++
      if (e.allDay) continue

      if (e.recurrence) {
        if (e.upcomingReminders?.length) await sweepRecurring(doc.path, e.upcomingReminders, e.title ?? "Evento")
        continue
      }

      if (e.reminderPushed) continue
      if (isStale(e.start)) {
        await fs.patchFields(doc.path, { reminderPushed: true })
        continue
      }
      if (!isDue(e.start)) continue

      for (const sub of subs) {
        await sendWebPush(sub, vapid, { title: e.title ?? "Evento", body: "Empieza ahora.", tag: doc.id })
        sent++
      }
      await fs.patchFields(doc.path, { reminderPushed: true })
    }
  }

  return { checked, sent }
}

export default {
  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(
      run(env)
        .then(({ checked, sent }) => console.log(`Reminder sweep: checked ${checked} items, sent ${sent} pushes.`))
        .catch((err) => console.error("Reminder sweep failed:", err)),
    )
  },
} satisfies ExportedHandler<Env>
